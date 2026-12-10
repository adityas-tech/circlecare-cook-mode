import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { commandEnv } from "./bin.ts";

const CLIP_DIR = "data/clips";

export async function ensureClip(url: string, startSec: number): Promise<string> {
  mkdirSync(CLIP_DIR, { recursive: true });
  const start = Math.max(0, Math.floor(startSec));
  const key = createHash("sha1").update(`${url}:${start}`).digest("hex").slice(0, 16);
  const out = join(CLIP_DIR, `${key}.mp4`);
  if (existsSync(out)) return out;

  const scratch = join(CLIP_DIR, `${key}-src`);
  mkdirSync(scratch, { recursive: true });
  try {
    await downloadSection(url, start, scratch);
    const source = readdirSync(scratch).find((file) => file.startsWith("src."));
    if (!source) throw new Error("No clip file");
    await run("ffmpeg", [
      "-y",
      "-i",
      join(scratch, source),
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
    return out;
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

async function downloadSection(url: string, start: number, scratch: string) {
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
}

function run(cmd: string, args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: "ignore", env: commandEnv() });
    child.on("error", () => reject(new Error(`${cmd} is not available`)));
    child.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`${cmd} failed`))));
  });
}
