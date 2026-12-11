export type CaptionLine = {
  startSec: number;
  text: string;
};

export type YoutubeSource = {
  platform: "youtube" | "instagram";
  videoId: string;
  url: string;
  title: string;
  author: string | null;
  durationSec: number | null;
  thumbnail: string | null;
  description: string;
  captionLanguage: string | null;
  captions: CaptionLine[];
  captionText: string;
};

export class SourceError extends Error {
  status: number;
  botWall: boolean;
  constructor(message: string, status = 502, botWall = false) {
    super(message);
    this.status = status;
    this.botWall = botWall;
  }
}

export function isBotWall(reason: string): boolean {
  return /sign in|not a bot|confirm you|login required/i.test(reason);
}

export const BOT_WALL_MESSAGE =
  "YouTube blocked this server from reading that video. You do not need to sign in. Paste the description below.";

type CaptionTrack = {
  baseUrl?: string;
  languageCode?: string;
  kind?: string;
};

type PlayerResponse = {
  playabilityStatus?: { status?: string; reason?: string };
  videoDetails?: {
    title?: string;
    author?: string;
    lengthSeconds?: string;
    shortDescription?: string;
    isLive?: boolean;
    isLiveContent?: boolean;
    thumbnail?: { thumbnails?: Array<{ url?: string }> };
  };
  captions?: {
    playerCaptionsTracklistRenderer?: {
      captionTracks?: CaptionTrack[];
    };
  };
};

export async function fetchYoutubeSource(videoId: string): Promise<YoutubeSource> {
  const player = await fetchPlayer(videoId);
  const status = player.playabilityStatus?.status;
  const reason = player.playabilityStatus?.reason || "";
  if (status === "LOGIN_REQUIRED" || isBotWall(reason)) {
    throw new SourceError(BOT_WALL_MESSAGE, 422, true);
  }
  if (status && status !== "OK") {
    throw new SourceError(
      reason || "Couldn't read that link. It may be private, region-locked, or removed.",
      422,
    );
  }

  const details = player.videoDetails;
  if (!details?.title) {
    throw new SourceError("Couldn't read that link. It may be private, region-locked, or removed.", 422);
  }
  if (details.isLive || details.isLiveContent) {
    throw new SourceError("Livestreams aren't supported. Paste a finished video.", 422);
  }

  const tracks = player.captions?.playerCaptionsTracklistRenderer?.captionTracks ?? [];
  const track = pickTrack(tracks);
  const captions = track?.baseUrl ? await fetchCaptions(track.baseUrl) : [];

  const thumbs = details.thumbnail?.thumbnails ?? [];
  return {
    platform: "youtube",
    videoId,
    url: `https://www.youtube.com/watch?v=${videoId}`,
    title: details.title,
    author: details.author ?? null,
    durationSec: details.lengthSeconds ? Number(details.lengthSeconds) : null,
    thumbnail: thumbs.at(-1)?.url ?? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    description: details.shortDescription ?? "",
    captionLanguage: track?.languageCode ?? null,
    captions,
    captionText: captions.map((line) => line.text).join(" "),
  };
}

async function fetchPlayer(videoId: string): Promise<PlayerResponse> {
  const response = await fetch("https://www.youtube.com/youtubei/v1/player?prettyPrint=false", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "user-agent": "com.google.android.youtube/20.10.38 (Linux; U; Android 14)",
    },
    body: JSON.stringify({
      context: {
        client: {
          clientName: "ANDROID",
          clientVersion: "20.10.38",
          androidSdkVersion: 34,
          hl: "en",
        },
      },
      videoId,
    }),
  });
  if (!response.ok) {
    throw new SourceError("Couldn't read that link. It may be private, region-locked, or removed.");
  }
  return (await response.json()) as PlayerResponse;
}

function pickTrack(tracks: CaptionTrack[]): CaptionTrack | null {
  const english = tracks.filter((track) => track.languageCode?.toLowerCase().startsWith("en"));
  return (
    english.find((track) => track.kind !== "asr") ??
    english[0] ??
    tracks.find((track) => track.kind !== "asr") ??
    tracks[0] ??
    null
  );
}

async function fetchCaptions(baseUrl: string): Promise<CaptionLine[]> {
  const response = await fetch(baseUrl, {
    headers: { "user-agent": "Mozilla/5.0", "accept-language": "en" },
  });
  if (!response.ok) return [];
  const xml = await response.text();
  return parseTimedText(xml);
}

function parseTimedText(xml: string): CaptionLine[] {
  const lines: CaptionLine[] = [];
  const paragraphs = xml.matchAll(/<p\b([^>]*)>([\s\S]*?)<\/p>/g);
  for (const match of paragraphs) {
    const attrs = match[1] ?? "";
    const start = Number(attrs.match(/\bt="(\d+)"/)?.[1] ?? "0") / 1000;
    const text = decodeXml(match[2].replace(/<[^>]+>/g, ""))
      .replace(/\s+/g, " ")
      .trim();
    if (!text || text === "[Music]" || text === "[Applause]") continue;
    const previous = lines.at(-1);
    if (previous && previous.text === text) continue;
    lines.push({ startSec: Math.round(start * 10) / 10, text });
  }
  return lines;
}

function decodeXml(value: string): string {
  return value
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'");
}
