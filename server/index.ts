import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { parseVideoUrl } from "../shared/url.ts";
import { loadEnv } from "./env.ts";
import { structureFromYoutube } from "./structure.ts";
import { fetchYoutubeSource, SourceError, type YoutubeSource } from "./youtube.ts";

loadEnv();

const app = new Hono();

app.get("/api/health", (c) => c.json({ ok: true, service: "cook-mode" }));

app.post("/api/structure", async (c) => {
  const body = await c.req.json().catch(() => null);
  const source = readSource(body && typeof body === "object" && "source" in body ? body.source : null);
  if (!source) return c.json({ error: "Missing video text." }, 400);
  try {
    const structured = await structureFromYoutube(source);
    return c.json(structured);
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
  if (parsed.platform === "instagram") {
    return c.json({ error: "Instagram isn't connected yet." }, 501);
  }

  try {
    const source = await fetchYoutubeSource(parsed.videoId);
    const structured = await structureFromYoutube(source);
    return c.json(structured);
  } catch (error) {
    if (error instanceof SourceError) return c.json({ error: error.message }, error.status as 400);
    const message = error instanceof Error ? error.message : "Couldn't write a recipe from that video.";
    return c.json({ error: message }, 502);
  }
});

app.post("/api/source", async (c) => {
  const body = await c.req.json().catch(() => null);
  const raw = body && typeof body === "object" && "url" in body ? String(body.url ?? "") : "";
  const parsed = parseVideoUrl(raw);
  if (!parsed.ok) return c.json({ error: parsed.error }, 400);
  if (parsed.platform === "instagram") {
    return c.json({ error: "Instagram isn't connected yet." }, 501);
  }

  try {
    const source = await fetchYoutubeSource(parsed.videoId);
    return c.json(source);
  } catch (error) {
    if (error instanceof SourceError) {
      return c.json({ error: error.message }, error.status as 400);
    }
    return c.json(
      { error: "Couldn't read that link. It may be private, region-locked, or removed." },
      502,
    );
  }
});

function readSource(value: unknown): YoutubeSource | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Partial<YoutubeSource>;
  if (!row.videoId || !row.title) return null;
  return {
    platform: "youtube",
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

const port = Number(process.env.PORT) || 8787;

serve({ fetch: app.fetch, port }, () => {
  console.log(`cook-mode api on http://localhost:${port}`);
});
