import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, renameSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";
import { commandEnv } from "./bin.ts";

const VIDEO_DIR = "data/videos";
const inflight = new Map<string, Promise<CachedVideo>>();

export type CachedVideo = {
  path: string;
  durationSec: number;
};

export type FrameShot = {
  t: number;
  file: string;
};

export function ensureVideo(url: string): Promise<CachedVideo> {
  const existing = inflight.get(url);
  if (existing) return existing;
  const job = loadVideo(url).finally(() => {
    if (inflight.get(url) === job) inflight.delete(url);
  });
  inflight.set(url, job);
  return job;
}

async function loadVideo(url: string): Promise<CachedVideo> {
  mkdirSync(VIDEO_DIR, { recursive: true });
  const key = createHash("sha1").update(url).digest("hex").slice(0, 16);
  const out = join(VIDEO_DIR, `${key}.mp4`);
  if (!existsSync(out) || statSync(out).size < 80_000) {
    const scratch = join(VIDEO_DIR, `${key}-dl`);
    rmSync(scratch, { recursive: true, force: true });
    mkdirSync(scratch, { recursive: true });
    try {
      await run("yt-dlp", [
        "--no-playlist",
        "--no-warnings",
        "-f",
        "18/b[height<=360][ext=mp4]/b[height<=360]/b",
        "--merge-output-format",
        "mp4",
        "-o",
        join(scratch, "video.%(ext)s"),
        url,
      ]);
      const file = readdirSync(scratch).find((name) => name.startsWith("video."));
      if (!file) throw new Error("No video file");
      rmSync(out, { force: true });
      renameSync(join(scratch, file), out);
    } finally {
      rmSync(scratch, { recursive: true, force: true });
    }
  }
  return { path: out, durationSec: await probe(out) };
}

export async function framesAt(video: string, times: number[], dir: string): Promise<FrameShot[]> {
  mkdirSync(dir, { recursive: true });
  const unique = [...new Set(times.map((time) => Math.max(0, Math.round(time))))].sort((a, b) => a - b);
  const shots: FrameShot[] = [];
  await mapPool(unique, 4, async (t) => {
    const file = join(dir, `t-${t}.jpg`);
    try {
      await run("ffmpeg", ["-y", "-ss", String(t), "-i", video, "-frames:v", "1", "-vf", "scale=360:-2", "-q:v", "6", file]);
      shots.push({ t, file });
    } catch {
      // A missed frame should not drop the whole match.
    }
  });
  return shots.sort((a, b) => a.t - b.t);
}

export async function sceneTimes(video: string, durationSec: number): Promise<number[]> {
  const stderr = await runCapture("ffmpeg", [
    "-i",
    video,
    "-vf",
    "select='gt(scene,0.3)',showinfo",
    "-f",
    "null",
    "-",
  ]);
  const times = [...stderr.matchAll(/pts_time:([0-9.]+)/g)]
    .map((match) => Math.round(Number(match[1])))
    .filter((time) => Number.isFinite(time) && time >= 0 && time < durationSec);
  return [...new Set(times)];
}

export function pickSpread(times: number[], count: number): number[] {
  if (times.length <= count) return times;
  const picked: number[] = [];
  for (let i = 0; i < count; i++) {
    const index = Math.round((i * (times.length - 1)) / Math.max(1, count - 1));
    picked.push(times[index]);
  }
  return [...new Set(picked)];
}

export function evenTimes(durationSec: number, count: number): number[] {
  const safe = Math.max(1, durationSec);
  return Array.from({ length: count }, (_, index) => Math.round(((index + 0.5) / count) * safe));
}

function probe(video: string): Promise<number> {
  return new Promise((resolve) => {
    const child = spawn("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", video], {
      stdio: ["ignore", "pipe", "ignore"],
      env: commandEnv(),
    });
    let out = "";
    child.stdout.on("data", (chunk) => {
      out += String(chunk);
    });
    child.on("error", () => resolve(0));
    child.on("close", () => resolve(Number(out) || 0));
  });
}

function run(cmd: string, args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: "ignore", env: commandEnv() });
    child.on("error", () => reject(new Error(`${cmd} is not available`)));
    child.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`${cmd} failed`))));
  });
}

function runCapture(cmd: string, args: string[]): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: ["ignore", "ignore", "pipe"], env: commandEnv() });
    let err = "";
    child.stderr.on("data", (chunk) => {
      err += String(chunk);
    });
    child.on("error", () => reject(new Error(`${cmd} is not available`)));
    child.on("close", (code) => (code === 0 ? resolve(err) : reject(new Error(`${cmd} failed`))));
  });
}

async function mapPool<T>(items: T[], size: number, fn: (item: T) => Promise<void>) {
  let index = 0;
  async function worker() {
    while (index < items.length) {
      const current = items[index];
      index += 1;
      await fn(current);
    }
  }
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, () => worker()));
}
