import { spawn } from "node:child_process";
import { commandEnv } from "./bin.ts";
import { SourceError, type YoutubeSource } from "./youtube.ts";

export async function fetchInstagramSource(videoId: string, url: string): Promise<YoutubeSource> {
  const json = await dump(url);
  const description = stringOf(json.description);
  const title = stringOf(json.title) || description.slice(0, 80) || "Instagram reel";
  return {
    platform: "instagram",
    videoId,
    url,
    title,
    author: stringOf(json.uploader) || stringOf(json.channel) || null,
    durationSec: typeof json.duration === "number" ? json.duration : null,
    thumbnail: stringOf(json.thumbnail) || null,
    description,
    captionLanguage: null,
    captions: [],
    captionText: "",
  };
}

function dump(url: string): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const child = spawn("yt-dlp", ["--skip-download", "--no-warnings", "--no-playlist", "--dump-single-json", url], {
      stdio: ["ignore", "pipe", "pipe"],
      env: commandEnv(),
    });
    let stdout = "";
    let stderr = "";
    const timer = setTimeout(() => child.kill(), 40000);
    child.stdout.on("data", (chunk) => {
      stdout += String(chunk);
    });
    child.stderr.on("data", (chunk) => {
      stderr += String(chunk);
    });
    child.on("error", () => {
      clearTimeout(timer);
      reject(new SourceError("Instagram reading isn't available on this server.", 501));
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code !== 0 || !stdout.trim()) {
        reject(new SourceError(instagramError(stderr), 422));
        return;
      }
      try {
        resolve(JSON.parse(stdout) as Record<string, unknown>);
      } catch {
        reject(new SourceError("Couldn't read that reel. It may be private, or Instagram blocked it.", 422));
      }
    });
  });
}

function instagramError(stderr: string): string {
  if (/login|cookie|private|restricted/i.test(stderr)) {
    return "Instagram blocked this reel. It may be private.";
  }
  return "Couldn't read that reel. It may be private, or Instagram blocked it.";
}

function stringOf(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}
