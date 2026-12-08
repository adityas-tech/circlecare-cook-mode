import { spawn } from "node:child_process";
import { commandEnv } from "./bin.ts";
import { readFile, readdir } from "node:fs/promises";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { YoutubeSource } from "./youtube.ts";

export async function readOnScreenText(url: string): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), "cook-mode-frames-"));
  try {
    await run("yt-dlp", [
      "--no-playlist",
      "--no-warnings",
      "-f",
      "wv[height<=480]/w",
      "--max-filesize",
      "40M",
      "-o",
      join(dir, "video.%(ext)s"),
      url,
    ]);
    const video = (await readdir(dir)).find((file) => file.startsWith("video."));
    if (!video) return "";
    const frames = await sampleFrames(join(dir, video), dir);
    if (frames.length === 0) return "";
    return askAboutFrames(frames);
  } catch {
    return "";
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

export async function addFrameText(source: YoutubeSource): Promise<YoutubeSource> {
  const seen = (await readOnScreenText(source.url)).trim();
  if (!seen || /^none[.!]?$/i.test(seen) || seen.split(/\s+/).length < 8) return source;
  return {
    ...source,
    description: `${source.description}\n\nOn-screen text:\n${seen}`.trim(),
    captionLanguage: "frames",
  };
}

async function sampleFrames(video: string, dir: string): Promise<string[]> {
  const duration = await probe(video);
  const files: string[] = [];
  for (let i = 1; i <= 6; i++) {
    const at = duration > 0 ? (duration * i) / 7 : i;
    const out = join(dir, `frame-${i}.jpg`);
    try {
      await run("ffmpeg", ["-y", "-ss", at.toFixed(2), "-i", video, "-frames:v", "1", "-vf", "scale=480:-1", out]);
      files.push(out);
    } catch {
      // A missed frame is not a failed recipe.
    }
  }
  return files;
}

function probe(video: string): Promise<number> {
  return new Promise((resolve) => {
    const child = spawn("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", video], {
      stdio: ["ignore", "pipe", "ignore"],
      env: commandEnv(),
    });
    let out = "";
    child.stdout.on("data", (chunk) => {
      out += String(chunk);
    });
    child.on("error", () => resolve(0));
    child.on("close", () => resolve(Number(out) || 0));
  });
}

async function askAboutFrames(files: string[]): Promise<string> {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) return "";
  const images = await Promise.all(
    files.map(async (file) => ({
      type: "image_url",
      image_url: { url: `data:image/jpeg;base64,${(await readFile(file)).toString("base64")}` },
    })),
  );
  const model = process.env.OPENROUTER_TRANSCRIBE_MODEL || "google/gemini-2.5-flash-lite";
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({
      model,
      temperature: 0,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "These are frames from a cooking video. Copy any recipe text you can see: ingredients, quantities, steps. Do not invent. If there is no recipe text, reply NONE.",
            },
            ...images,
          ],
        },
      ],
    }),
  });
  if (!response.ok) return "";
  const body = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
    usage?: { cost?: number; prompt_tokens?: number; completion_tokens?: number };
  };
  if (body.usage) {
    console.log(
      `cost model=${model} prompt=${body.usage.prompt_tokens ?? 0} completion=${body.usage.completion_tokens ?? 0} usd=${(body.usage.cost ?? 0).toFixed(6)} video=frames`,
    );
  }
  return body.choices?.[0]?.message?.content?.trim() ?? "";
}

function run(cmd: string, args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: "ignore", env: commandEnv() });
    child.on("error", () => reject(new Error(`${cmd} is not available`)));
    child.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`${cmd} failed`))));
  });
}
