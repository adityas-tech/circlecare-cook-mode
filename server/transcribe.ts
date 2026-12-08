import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { toCompactMp3, withDownloadedAudio } from "./media.ts";
import type { YoutubeSource } from "./youtube.ts";

const THIN_WORDS = 80;
const MAX_SECONDS = 12 * 60;

export function isThin(source: Pick<YoutubeSource, "description" | "captionText">): boolean {
  return wordCount(`${source.description} ${source.captionText}`) < THIN_WORDS;
}

export function tooLongToTranscribe(durationSec: number | null): boolean {
  return durationSec != null && durationSec > MAX_SECONDS;
}

export async function transcribeUrl(url: string): Promise<string> {
  return withDownloadedAudio(url, async (file) => {
    const mp3 = join(file + ".mp3");
    await toCompactMp3(file, mp3);
    const audio = await readFile(mp3);
    return transcribeAudio(audio);
  });
}

export async function fillFromAudio(source: YoutubeSource): Promise<YoutubeSource> {
  if (!isThin(source)) return source;
  if (tooLongToTranscribe(source.durationSec)) {
    throw new Error("This video is too long to transcribe, and it has no captions.");
  }
  let text = "";
  try {
    text = await transcribeUrl(source.url);
  } catch {
    return source;
  }
  if (wordCount(text) < 8) return source;
  return {
    ...source,
    captionLanguage: "transcript",
    captionText: text,
    captions: [{ startSec: 0, text }],
  };
}

async function transcribeAudio(audio: Buffer): Promise<string> {
  const cloudflare = await cloudflareWhisper(audio);
  if (cloudflare) return cloudflare;
  return openRouterWhisper(audio);
}

async function cloudflareWhisper(audio: Buffer): Promise<string | null> {
  const account = process.env.CF_ACCOUNT_ID;
  const token = process.env.CF_API_TOKEN;
  if (!account || !token) return null;
  const response = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/@cf/openai/whisper`,
    {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/octet-stream" },
      body: new Uint8Array(audio),
    },
  );
  if (!response.ok) return null;
  const data = (await response.json()) as { result?: { text?: string } };
  return data.result?.text?.trim() || null;
}

async function openRouterWhisper(audio: Buffer): Promise<string> {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new Error("Transcription isn't configured.");
  const model = process.env.OPENROUTER_TRANSCRIBE_MODEL || "google/gemini-2.5-flash-lite";
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      authorization: `Bearer ${key}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model,
      temperature: 0,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Transcribe the spoken words. Keep quantities and ingredient names exact. Skip music. Return only the transcript.",
            },
            {
              type: "input_audio",
              input_audio: { data: audio.toString("base64"), format: "mp3" },
            },
          ],
        },
      ],
    }),
  });
  const body = (await response.json()) as {
    error?: { message?: string };
    choices?: Array<{ message?: { content?: string } }>;
    usage?: { cost?: number; prompt_tokens?: number; completion_tokens?: number };
  };
  if (!response.ok) throw new Error(body.error?.message || "Couldn't transcribe the audio.");
  const text = body.choices?.[0]?.message?.content?.trim() ?? "";
  if (body.usage) {
    console.log(
      `cost model=${model} prompt=${body.usage.prompt_tokens ?? 0} completion=${body.usage.completion_tokens ?? 0} usd=${(body.usage.cost ?? 0).toFixed(6)} video=transcript`,
    );
  }
  return text;
}

function wordCount(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}
