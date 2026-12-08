export type ParsedVideo =
  | { ok: true; platform: "youtube" | "instagram"; videoId: string; url: string }
  | { ok: false; error: string };

const YT_ID = /^[\w-]{11}$/;
const IG_ID = /^[\w-]{5,}$/;

export function parseVideoUrl(input: string): ParsedVideo {
  const trimmed = input.trim();
  if (!trimmed) return { ok: false, error: "Paste a YouTube or Instagram link." };

  let url: URL;
  try {
    url = new URL(trimmed.includes("://") ? trimmed : `https://${trimmed}`);
  } catch {
    return { ok: false, error: "That doesn't look like a YouTube or Instagram link." };
  }

  const host = url.hostname.replace(/^www\./, "").replace(/^m\./, "");

  if (host === "youtu.be" || host.endsWith("youtube.com") || host === "youtube-nocookie.com") {
    return parseYoutube(url, host);
  }
  if (host === "instagram.com" || host.endsWith(".instagram.com")) {
    return parseInstagram(url);
  }
  return { ok: false, error: "That doesn't look like a YouTube or Instagram link." };
}

function parseYoutube(url: URL, host: string): ParsedVideo {
  if (url.pathname.startsWith("/live/") || url.pathname === "/live") {
    return { ok: false, error: "Livestreams aren't supported. Paste a finished video." };
  }
  if (url.pathname === "/playlist" || (url.searchParams.has("list") && !url.searchParams.get("v") && host !== "youtu.be")) {
    return { ok: false, error: "Paste a video link, not a playlist." };
  }

  let id: string | null = null;
  if (host === "youtu.be") {
    id = url.pathname.split("/").filter(Boolean)[0] ?? null;
  } else if (url.pathname === "/watch") {
    id = url.searchParams.get("v");
  } else {
    const match = url.pathname.match(/^\/(?:shorts|embed)\/([\w-]{11})/);
    id = match?.[1] ?? null;
  }

  if (!id || !YT_ID.test(id)) {
    return { ok: false, error: "That doesn't look like a YouTube or Instagram link." };
  }

  return {
    ok: true,
    platform: "youtube",
    videoId: id,
    url: `https://www.youtube.com/watch?v=${id}`,
  };
}

function parseInstagram(url: URL): ParsedVideo {
  const parts = url.pathname.split("/").filter(Boolean);
  const markers = new Set(["reel", "reels", "p", "tv"]);
  const marker = parts.findIndex((part) => markers.has(part));
  const id = marker >= 0 ? parts[marker + 1] : null;
  if (!id || !IG_ID.test(id)) {
    return {
      ok: false,
      error: "That Instagram link doesn't include a reel id. Open the reel and copy its link.",
    };
  }
  const kind = parts[marker] === "p" ? "p" : parts[marker] === "tv" ? "tv" : "reel";
  return {
    ok: true,
    platform: "instagram",
    videoId: id,
    url: `https://www.instagram.com/${kind}/${id}/`,
  };
}
