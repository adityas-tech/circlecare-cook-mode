import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { commandEnv } from "./bin.ts";
import { ensureVideo } from "./video.ts";

const CLIP_DIR = "data/clips";

export async function ensureClip(url: string, startSec: number): Promise<string> {
  mkdirSync(CLIP_DIR, { recursive: true });
  const start = Math.max(0, Math.floor(startSec));
  const key = createHash("sha1").update(`${url}:${start}`).digest("hex").slice(0, 16);
  const out = join(CLIP_DIR, `${key}.mp4`);
  if (existsSync(out)) return out;

  try {
    const video = await ensureVideo(url);
    await cut(video.path, start, out);
    return out;
  } catch {
    return cutSection(url, start, key, out);
  }
}

function cut(video: string, start: number, out: string): Promise<void> {
  const lead = Math.min(1, start);
  return run("ffmpeg", [
    "-y",
    "-ss",
    String(Math.max(0, start - lead)),
    "-i",
    video,
    "-ss",
    String(lead),
    "-t",
    "4",
    "-an",
    "-c:v",
    "libx264",
    "-preset",
    "ultrafast",
    "-vf",
    "scale=480:-2",
    "-movflags",
    "+faststart",
    out,
  ]);
}

async function cutSection(url: string, start: number, key: string, out: string): Promise<string> {
  const scratch = join(CLIP_DIR, `${key}-src`);
  mkdirSync(scratch, { recursive: true });
  try {
    const output = join(scratch, "src.%(ext)s");
    try {
      await run("yt-dlp", [
        "--no-playlist",
        "--no-warnings",
        "--download-sections",
        `*${start}-${start + 5}`,
        "--force-keyframes-at-cuts",
        "-f",
        "18/b[height<=480]/b",
        "-o",
        output,
        url,
      ]);
    } catch {
      await run("yt-dlp", [
        "--no-playlist",
        "--no-warnings",
        "--download-sections",
        "*0-5",
        "--force-keyframes-at-cuts",
        "-f",
        "18/b[height<=480]/b",
        "-o",
        output,
        url,
      ]);
    }
    const source = readdirSync(scratch).find((file) => file.startsWith("src."));
    if (!source) throw new Error("No clip file");
    await cut(join(scratch, source), 0, out);
    return out;
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

function run(cmd: string, args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: "ignore", env: commandEnv() });
    child.on("error", () => reject(new Error(`${cmd} is not available`)));
    child.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`${cmd} failed`))));
  });
}
