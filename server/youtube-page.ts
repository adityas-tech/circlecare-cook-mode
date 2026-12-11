import { BOT_WALL_MESSAGE, SourceError, type YoutubeSource } from "./youtube.ts";

type OEmbed = {
  title?: string;
  author_name?: string;
  thumbnail_url?: string;
};

export function pageTextFromResponses(body: unknown): string {
  if (!body || typeof body !== "object") return "";
  const output = (body as { output?: unknown }).output;
  if (!Array.isArray(output)) return "";
  const chunks: string[] = [];
  for (const item of output) {
    if (!item || typeof item !== "object") continue;
    const row = item as { type?: string; content?: unknown };
    if (row.type !== "openrouter:web_fetch" || typeof row.content !== "string") continue;
    chunks.push(row.content);
  }
  return chunks.join("\n").replace(/\s+/g, " ").trim();
}

export function usablePageText(text: string): boolean {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length < 40) return false;
  const head = text.slice(0, 320).toLowerCase();
  return !/sign in to confirm|not a bot|about press copyright/.test(head);
}

export async function readPublicYoutube(videoId: string): Promise<{ source: YoutubeSource; usd: number }> {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new SourceError(BOT_WALL_MESSAGE, 422, true);

  const [meta, page] = await Promise.all([fetchOEmbed(videoId), fetchPage(key, videoId)]);
  if (!usablePageText(page.text)) throw new SourceError(BOT_WALL_MESSAGE, 422, true);

  return {
    usd: page.usd,
    source: {
      platform: "youtube",
      videoId,
      url: `https://www.youtube.com/watch?v=${videoId}`,
      title: meta.title || "YouTube video",
      author: meta.author,
      durationSec: null,
      thumbnail: meta.thumbnail || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      description: page.text.slice(0, 6000),
      captionLanguage: null,
      captions: [],
      captionText: "",
    },
  };
}

async function fetchOEmbed(videoId: string): Promise<{ title: string; author: string | null; thumbnail: string | null }> {
  try {
    const response = await fetch(
      `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${videoId}`)}`,
      { signal: AbortSignal.timeout(12000) },
    );
    if (!response.ok) return { title: "", author: null, thumbnail: null };
    const body = (await response.json()) as OEmbed;
    return {
      title: body.title?.trim() || "",
      author: body.author_name?.trim() || null,
      thumbnail: body.thumbnail_url?.trim() || null,
    };
  } catch {
    return { title: "", author: null, thumbnail: null };
  }
}

async function fetchPage(key: string, videoId: string): Promise<{ text: string; usd: number }> {
  let usd = 0;
  let last = "empty";
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const page = await fetchPageOnce(key, videoId);
      usd += page.usd;
      if (usablePageText(page.text)) return { text: page.text, usd };
      last = "thin";
    } catch (error) {
      last = error instanceof Error ? error.message : "failed";
    }
  }
  console.log(`youtube-page-failed video=${videoId} reason=${last}`);
  throw new SourceError(BOT_WALL_MESSAGE, 422, true);
}

async function fetchPageOnce(key: string, videoId: string): Promise<{ text: string; usd: number }> {
  const model = process.env.OPENROUTER_MODEL || "google/gemini-2.5-flash-lite";
  const response = await fetch("https://openrouter.ai/api/v1/responses", {
    method: "POST",
    headers: {
      authorization: `Bearer ${key}`,
      "content-type": "application/json",
    },
    signal: AbortSignal.timeout(30000),
    body: JSON.stringify({
      model,
      max_output_tokens: 32,
      tool_choice: "required",
      tools: [
        {
          type: "openrouter:web_fetch",
          parameters: {
            engine: "exa",
            max_uses: 1,
            allowed_domains: ["youtube.com", "www.youtube.com"],
          },
        },
      ],
      input: `Call web_fetch now on https://www.youtube.com/watch?v=${videoId}. Do not refuse.`,
    }),
  });
  const body = (await response.json().catch(() => null)) as { error?: { message?: string }; usage?: { cost?: number } } | null;
  if (!response.ok || !body) {
    throw new Error(body?.error?.message || `page read ${response.status}`);
  }
  const usd = typeof body.usage?.cost === "number" ? body.usage.cost : 0.001;
  return { text: pageTextFromResponses(body), usd };
}
