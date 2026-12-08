import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { parseVideoUrl } from "../shared/url.ts";
import { loadEnv } from "./env.ts";
import { structureFromYoutube } from "./structure.ts";
import { fetchYoutubeSource, SourceError } from "./youtube.ts";

loadEnv();

const app = new Hono();

app.get("/api/health", (c) => c.json({ ok: true, service: "cook-mode" }));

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

const port = Number(process.env.PORT) || 8787;

serve({ fetch: app.fetch, port }, () => {
  console.log(`cook-mode api on http://localhost:${port}`);
});
