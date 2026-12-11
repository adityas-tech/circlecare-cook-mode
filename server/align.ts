import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { framesAt, ensureVideo, type FrameShot } from "./video.ts";

export type MomentStep = {
  id: string;
  instruction: string;
  hintSec?: number | null;
};

const jobs = new Map<string, Promise<Record<string, number | null>>>();
const ALIGN_MODEL = process.env.OPENROUTER_ALIGN_MODEL || "google/gemini-3.1-flash-lite";

export function alignMoments(url: string, steps: MomentStep[]): Promise<Record<string, number | null>> {
  const usable = steps
    .filter((step) => step.id && step.instruction)
    .slice(0, 14)
    .map((step) => ({
      id: step.id,
      instruction: step.instruction.replace(/\s+/g, " ").trim(),
      hintSec: step.hintSec ?? null,
    }));
  const key = createHash("sha1")
    .update(`v6\n${url}\n${usable.map((step) => `${step.id}:${step.instruction}`).join("\n")}`)
    .digest("hex")
    .slice(0, 20);
  const existing = jobs.get(key);
  if (existing) return existing;
  const job = runAlign(url, usable, key).finally(() => {
    if (jobs.get(key) === job) jobs.delete(key);
  });
  jobs.set(key, job);
  return job;
}

async function runAlign(url: string, steps: MomentStep[], key: string): Promise<Record<string, number | null>> {
  const cache = join("data/align", `${key}.json`);
  if (existsSync(cache)) return JSON.parse(readFileSync(cache, "utf8")) as Record<string, number | null>;
  if (!steps.length) return {};

  const video = await ensureVideo(url);
  const dir = await mkdtemp(join(tmpdir(), "cook-align-"));
  const moments: Record<string, number | null> = {};
  try {
    await mapPool(steps, 2, async (step) => {
      moments[step.id] = await momentFor(video.path, video.durationSec || 0, step, join(dir, safeId(step.id)));
    });
    mkdirSync("data/align", { recursive: true });
    writeFileSync(cache, JSON.stringify(moments));
    return moments;
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

async function momentFor(video: string, duration: number, step: MomentStep, dir: string): Promise<number | null> {
  const hint = step.hintSec;
  if (hint == null || !Number.isFinite(hint)) return null;
  const frames = await framesAt(video, windowTimes(hint, duration), dir);
  const hits: number[] = [];
  await mapPool(frames, 4, async (frame) => {
    if (await showsAction(frame, step.instruction)) hits.push(frame.t);
  });
  if (!hits.length || hint == null) return hits.length ? Math.min(...hits) : null;
  const later = hits.filter((time) => time >= hint + 18);
  const chosen = Math.min(...(later.length ? later : hits));
  return chosen;
}

function windowTimes(hint: number, duration: number): number[] {
  const end = duration > 0 ? Math.floor(duration) - 1 : hint + 96;
  const times: number[] = [];
  for (let offset = -12; offset <= 96; offset += 12) {
    const t = Math.round(hint + offset);
    if (t >= 0 && t <= end) times.push(t);
  }
  return [...new Set(times)];
}

async function showsAction(frame: FrameShot, instruction: string): Promise<boolean> {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) return false;
  try {
    const image = (await readFile(frame.file)).toString("base64");
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      signal: AbortSignal.timeout(40_000),
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({
        model: ALIGN_MODEL,
        temperature: 0,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `Step: ${instruction}
What food is visibly cooking or being poured into the pan? Reply JSON {"food":"...","match":true} or {"food":"NONE","match":false}.
match true only if that pan food is the food in this step.
Food only on a cutting board does not count. A talking head is NONE.`,
              },
              { type: "image_url", image_url: { url: `data:image/jpeg;base64,${image}` } },
            ],
          },
        ],
      }),
    });
    if (!response.ok) return false;
    const body = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
      usage?: { cost?: number; prompt_tokens?: number; completion_tokens?: number };
    };
    if (body.usage) {
      console.log(
        `cost model=${ALIGN_MODEL} prompt=${body.usage.prompt_tokens ?? 0} completion=${body.usage.completion_tokens ?? 0} usd=${(body.usage.cost ?? 0).toFixed(6)} video=align`,
      );
    }
    const text = body.choices?.[0]?.message?.content ?? "";
    return foodFits(text, instruction);
  } catch {
    return false;
  }
}

function foodFits(text: string, instruction: string): boolean {
  if (!/"match"\s*:\s*true/.test(text)) return false;
  const food = (text.match(/"food"\s*:\s*"([^"]+)"/)?.[1] ?? "").toLowerCase();
  if (!food || food === "none") return false;
  const step = instruction.toLowerCase();
  const aliases: Record<string, string[]> = {
    onion: ["onion", "shallot"],
    tomato: ["tomato"],
    chicken: ["chicken"],
    garlic: ["garlic", "ginger"],
    chili: ["chili", "chilli", "chile"],
    spice: ["spice", "cumin", "turmeric", "masala", "cardamom"],
    ghee: ["ghee", "butter"],
    cream: ["cream"],
    cashew: ["cashew"],
  };
  for (const [word, names] of Object.entries(aliases)) {
    if (!step.includes(word) && !names.some((name) => step.includes(name))) continue;
    if (names.some((name) => food.includes(name))) return true;
  }
  const words = food.split(/[^a-z]+/).filter((word) => word.length > 4);
  return words.some((word) => step.includes(word));
}

function safeId(id: string) {
  return id.replace(/[^a-z0-9_-]/gi, "").slice(0, 24) || "step";
}

async function mapPool<T>(items: T[], size: number, fn: (item: T) => Promise<void>) {
  let index = 0;
  async function worker() {
    while (index < items.length) {
      const current = items[index];
      index += 1;
      await fn(current);
    }
  }
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, () => worker()));
}
