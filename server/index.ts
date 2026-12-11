import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import { Hono } from "hono";
import type { Recipe } from "../shared/recipe.ts";
import { parseVideoUrl } from "../shared/url.ts";
import { alignMoments, type MomentStep } from "./align.ts";
import { answerCook, NOT_SURE } from "./ask.ts";
import { hearCook } from "./hear.ts";
import { ensureClip } from "./clip.ts";
import { addFrameText } from "./frames.ts";
import { fetchInstagramSource } from "./instagram.ts";
import { loadEnv } from "./env.ts";
import { openStore, spendGuard } from "./store.ts";
import { structureFromYoutube } from "./structure.ts";
import { fillFromAudio, isThin } from "./transcribe.ts";
import { readPublicYoutube } from "./youtube-page.ts";
import { fetchYoutubeSource, SourceError, type YoutubeSource } from "./youtube.ts";

loadEnv();
const store = openStore();

const app = new Hono();

app.get("/api/health", (c) => c.json({ ok: true, service: "cook-mode" }));

app.post("/api/hear", async (c) => {
  const body = await c.req.json().catch(() => null);
  const row = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const audio = typeof row.audio === "string" ? row.audio : "";
  if (audio.length < 1000) return c.json({ transcript: "", action: "ignore", say: "" });
  const blocked = spendGuard(store, clientIp(c));
  if (blocked) {
    return c.json({
      transcript: "",
      action: "answer",
      say: "I'm not sure right now. Check the original recipe.",
    });
  }
  try {
    const heard = await hearCook({
      wavBase64: audio.replace(/^data:audio\/wav;base64,/, ""),
      dish: typeof row.dish === "string" ? row.dish : "",
      step: typeof row.step === "string" ? row.step : "",
      heat: typeof row.heat === "string" ? row.heat : "",
      doneness: typeof row.doneness === "string" ? row.doneness : "",
      ingredients: stringList(row.ingredients),
      steps: stringList(row.steps),
      justSaid: typeof row.justSaid === "string" ? row.justSaid : "",
    });
    return c.json(heard);
  } catch {
    return c.json({ transcript: "", action: "ignore", say: "" });
  }
});

app.post("/api/ask", async (c) => {
  const body = await c.req.json().catch(() => null);
  const row = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const question = typeof row.question === "string" ? row.question.trim() : "";
  if (!question) return c.json({ answer: NOT_SURE });
  const blocked = spendGuard(store, clientIp(c));
  if (blocked) return c.json({ answer: "I'm not sure right now. Check the original recipe." });
  try {
    const answer = await answerCook({
      question,
      dish: typeof row.dish === "string" ? row.dish : "",
      step: typeof row.step === "string" ? row.step : "",
      heat: typeof row.heat === "string" ? row.heat : "",
      doneness: typeof row.doneness === "string" ? row.doneness : "",
      ingredients: stringList(row.ingredients),
      steps: stringList(row.steps),
    });
    return c.json({ answer });
  } catch {
    return c.json({ answer: NOT_SURE });
  }
});

app.post("/api/moments", async (c) => {
  const body = await c.req.json().catch(() => null);
  const raw = body && typeof body === "object" && "url" in body ? String(body.url ?? "") : "";
  const parsed = parseVideoUrl(raw);
  if (!parsed.ok) return c.json({ error: parsed.error, moments: {}, aligned: false }, 400);
  const steps = readMomentSteps(body);
  if (!steps.length) return c.json({ moments: {}, aligned: false });
  try {
    const moments = await alignMoments(parsed.url, steps);
    return c.json({ moments, aligned: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Couldn't match the video to the steps.";
    console.log(`align-failed ${message}`);
    return c.json({ moments: {}, aligned: false, error: message });
  }
});

app.get("/api/clip", async (c) => {
  const raw = c.req.query("url") || "";
  const start = Number(c.req.query("t") || 0);
  const parsed = parseVideoUrl(raw);
  if (!parsed.ok) return c.json({ error: parsed.error }, 400);
  try {
    const file = await ensureClip(parsed.url, Number.isFinite(start) ? start : 0);
    const bytes = await readFile(file);
    return new Response(bytes, {
      headers: {
        "content-type": "video/mp4",
        "cache-control": "public, max-age=86400",
      },
    });
  } catch {
    return c.json({ error: "Couldn't cut that moment from the video." }, 502);
  }
});

app.post("/api/frames", async (c) => {
  const body = await c.req.json().catch(() => null);
  const source = readSource(body && typeof body === "object" && "source" in body ? body.source : null);
  if (!source) return c.json({ error: "Missing video text." }, 400);
  if (!isThin(source)) return c.json({ source, looked: false });
  const filled = await addFrameText(source);
  return c.json({ source: filled, looked: filled.captionLanguage === "frames" });
});

app.post("/api/transcribe", async (c) => {
  const body = await c.req.json().catch(() => null);
  const source = readSource(body && typeof body === "object" && "source" in body ? body.source : null);
  if (!source) return c.json({ error: "Missing video text." }, 400);
  if (!isThin(source)) return c.json({ source, transcribed: false });
  try {
    const filled = await fillFromAudio(source);
    return c.json({ source: filled, transcribed: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Couldn't transcribe the audio.";
    return c.json({ error: message }, 502);
  }
});

app.post("/api/structure", async (c) => {
  const body = await c.req.json().catch(() => null);
  const source = readSource(body && typeof body === "object" && "source" in body ? body.source : null);
  if (!source) return c.json({ error: "Missing video text." }, 400);
  const key = cacheKey(source.platform, source.videoId);
  const cached = store.getRecipe(key) ?? (source.platform === "youtube" ? store.getRecipe(source.videoId) : null);
  if (cached) {
    primeMoments(cached.source.url, cached.steps);
    return c.json(cacheHit(cached));
  }
  const blocked = spendGuard(store, clientIp(c));
  if (blocked) return c.json({ error: blocked }, 429);
  try {
    const structured = await structureFromYoutube(source);
    store.saveRecipe(key, structured.recipe, structured.cost.usd, clientIp(c));
    primeMoments(source.url, structured.recipe.steps);
    return c.json({ ...structured, cached: false });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Couldn't write a recipe from that video.";
    return c.json({ error: message }, 502);
  }
});

app.post("/api/recipe", async (c) => {
  const body = await c.req.json().catch(() => null);
  const raw = body && typeof body === "object" && "url" in body ? String(body.url ?? "") : "";
  const parsed = parseVideoUrl(raw);
  if (!parsed.ok) return c.json({ error: parsed.error }, 400);

  const key = cacheKey(parsed.platform, parsed.videoId);
  const cached = store.getRecipe(key) ?? (parsed.platform === "youtube" ? store.getRecipe(parsed.videoId) : null);
  if (cached) {
    primeMoments(cached.source.url, cached.steps);
    return c.json(cacheHit(cached));
  }
  const blocked = spendGuard(store, clientIp(c));
  if (blocked) return c.json({ error: blocked }, 429);

  try {
    const fetched = await fetchSource(parsed, clientIp(c));
    let source = await fillFromAudio(fetched);
    if (isThin(source)) source = await addFrameText(source);
    if (isThin(source)) {
      throw new Error("Couldn't hear or see a recipe in that video.");
    }
    const structured = await structureFromYoutube(source);
    store.saveRecipe(key, structured.recipe, structured.cost.usd, clientIp(c));
    primeMoments(parsed.url, structured.recipe.steps);
    return c.json({ ...structured, cached: false });
  } catch (error) {
    if (error instanceof SourceError) {
      return c.json({ error: error.message, needsCaption: error.botWall }, error.status as 400);
    }
    const message = error instanceof Error ? error.message : "Couldn't write a recipe from that video.";
    return c.json({ error: message }, 502);
  }
});

app.post("/api/caption", async (c) => {
  const body = await c.req.json().catch(() => null);
  const raw = body && typeof body === "object" && "url" in body ? String(body.url ?? "") : "";
  const caption = body && typeof body === "object" && "caption" in body ? String(body.caption ?? "").trim() : "";
  const parsed = parseVideoUrl(raw);
  if (!parsed.ok) return c.json({ error: parsed.error }, 400);
  if (caption.split(/\s+/).filter(Boolean).length < 20) {
    return c.json({ error: "Paste the caption. A few words is not a recipe." }, 400);
  }
  const key = cacheKey(parsed.platform, parsed.videoId);
  const blocked = spendGuard(store, clientIp(c));
  if (blocked) return c.json({ error: blocked }, 429);
  try {
    const structured = await structureFromYoutube({
      platform: parsed.platform,
      videoId: parsed.videoId,
      url: parsed.url,
      title: caption.slice(0, 80),
      author: null,
      durationSec: null,
      thumbnail: null,
      description: caption,
      captionLanguage: "caption",
      captions: [],
      captionText: caption,
    });
    structured.recipe.readFrom = "Pasted caption";
    store.saveRecipe(key, structured.recipe, structured.cost.usd, clientIp(c));
    return c.json({ ...structured, cached: false });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Couldn't write a recipe from that caption.";
    return c.json({ error: message }, 502);
  }
});

app.post("/api/source", async (c) => {
  const body = await c.req.json().catch(() => null);
  const raw = body && typeof body === "object" && "url" in body ? String(body.url ?? "") : "";
  const parsed = parseVideoUrl(raw);
  if (!parsed.ok) return c.json({ error: parsed.error }, 400);

  const key = cacheKey(parsed.platform, parsed.videoId);
  const cached = store.getRecipe(key) ?? (parsed.platform === "youtube" ? store.getRecipe(parsed.videoId) : null);
  if (cached) return c.json(cacheHit(cached));
  const blocked = spendGuard(store, clientIp(c));
  if (blocked) return c.json({ error: blocked }, 429);

  try {
    const source = await fetchSource(parsed, clientIp(c));
    return c.json({ cached: false, source });
  } catch (error) {
    if (error instanceof SourceError) {
      const needsCaption = parsed.platform === "instagram" || error.botWall;
      return c.json(
        {
          error: needsCaption && parsed.platform === "instagram"
            ? "Instagram blocked this reel. Paste the caption and I'll cook from that."
            : error.message,
          needsCaption,
        },
        error.status as 400,
      );
    }
    return c.json(
      { error: "Couldn't read that link. It may be private, region-locked, or removed." },
      502,
    );
  }
});

function stringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string" && item.trim().length > 0).slice(0, 40);
}

function primeMoments(url: string, steps: Recipe["steps"]) {
  const compact: MomentStep[] = steps.slice(0, 14).map((step) => ({
    id: step.id,
    instruction: step.instruction,
    hintSec: step.timestampSec,
  }));
  void alignMoments(url, compact).catch((error) => {
    console.log(`align-failed ${error instanceof Error ? error.message : "unknown"}`);
  });
}

function readMomentSteps(body: unknown): MomentStep[] {
  if (!body || typeof body !== "object" || !("steps" in body) || !Array.isArray(body.steps)) return [];
  return body.steps.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const row = item as { id?: unknown; instruction?: unknown; hintSec?: unknown };
    const id = typeof row.id === "string" ? row.id : "";
    const instruction = typeof row.instruction === "string" ? row.instruction : "";
    if (!id || !instruction) return [];
    const hint = typeof row.hintSec === "number" && Number.isFinite(row.hintSec) ? row.hintSec : null;
    return [{ id, instruction, hintSec: hint }];
  });
}

function cacheKey(platform: string, videoId: string) {
  return `${platform}:${videoId}`;
}

async function fetchSource(
  parsed: { platform: "youtube" | "instagram"; videoId: string; url: string },
  ip: string,
) {
  if (parsed.platform === "instagram") return fetchInstagramSource(parsed.videoId, parsed.url);
  try {
    return await fetchYoutubeSource(parsed.videoId);
  } catch (error) {
    if (!(error instanceof SourceError) || !error.botWall) throw error;
    const recovered = await readPublicYoutube(parsed.videoId);
    store.noteSpend(parsed.videoId, recovered.usd, ip);
    return recovered.source;
  }
}

function clientIp(c: { req: { header: (name: string) => string | undefined } }) {
  return c.req.header("x-forwarded-for")?.split(",")[0].trim() || "local";
}

function cacheHit(recipe: Recipe) {
  console.log(`cache hit video=${recipe.source.videoId}`);
  return {
    cached: true as const,
    recipe,
    cost: { model: "cache", promptTokens: 0, completionTokens: 0, usd: 0 },
  };
}

function readSource(value: unknown): YoutubeSource | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Partial<YoutubeSource>;
  if (!row.videoId || !row.title) return null;
  return {
    platform: row.platform === "instagram" ? "instagram" : "youtube",
    videoId: row.videoId,
    url: row.url || `https://www.youtube.com/watch?v=${row.videoId}`,
    title: row.title,
    author: row.author ?? null,
    durationSec: row.durationSec ?? null,
    thumbnail: row.thumbnail ?? null,
    description: row.description ?? "",
    captionLanguage: row.captionLanguage ?? null,
    captions: Array.isArray(row.captions) ? row.captions : [],
    captionText: row.captionText ?? (Array.isArray(row.captions) ? row.captions.map((line) => line.text).join(" ") : ""),
    };
}

if (existsSync("dist/index.html")) {
  app.use("/assets/*", serveStatic({ root: "./dist" }));
  app.use("/favicon.svg", serveStatic({ root: "./dist" }));
  app.get("*", serveStatic({ path: "./dist/index.html" }));
}

const port = Number(process.env.PORT) || 8787;

serve({ fetch: app.fetch, port, hostname: "0.0.0.0" }, () => {
  console.log(`cook-mode api on http://0.0.0.0:${port}`);
});
