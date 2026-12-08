import { spawn } from "node:child_process";
import { commandEnv } from "./bin.ts";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const MAX_AUDIO_SECONDS = 12 * 60;

export async function withDownloadedAudio<T>(url: string, run: (file: string) => Promise<T>): Promise<T> {
  const dir = await mkdtemp(join(tmpdir(), "cook-mode-"));
  try {
    await runYtDlp([
      "--no-playlist",
      "--no-warnings",
      "-f",
      "ba[ext=m4a]/ba/b",
      "--max-filesize",
      "25M",
      "--match-filter",
      `duration <= ${MAX_AUDIO_SECONDS}`,
      "-o",
      join(dir, "audio.%(ext)s"),
      url,
    ]);
    const files = await readdir(dir);
    const audio = files.find((file) => file.startsWith("audio."));
    if (!audio) {
      throw new Error("This video is too long to transcribe, and it has no captions.");
    }
    return await run(join(dir, audio));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

export function toCompactMp3(input: string, output: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn("ffmpeg", ["-y", "-i", input, "-ac", "1", "-ar", "16000", "-b:a", "32k", output], {
      stdio: "ignore",
      env: commandEnv(),
    });
    child.on("error", () => reject(new Error("Couldn't prepare the audio.")));
    child.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error("Couldn't prepare the audio."));
    });
  });
}

export function ytDlpAvailable(): Promise<boolean> {
  return new Promise((resolve) => {
    const child = spawn("yt-dlp", ["--version"], { stdio: "ignore", env: commandEnv() });
    child.on("error", () => resolve(false));
    child.on("close", (code) => resolve(code === 0));
  });
}

function runYtDlp(args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn("yt-dlp", args, { stdio: ["ignore", "ignore", "pipe"], env: commandEnv() });
    let stderr = "";
    child.stderr.on("data", (chunk) => {
      stderr += String(chunk);
    });
    child.on("error", () => {
      reject(new Error("Audio download isn't available on this server."));
    });
    child.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(cleanYtError(stderr)));
    });
  });
}

function cleanYtError(stderr: string): string {
  if (/login|cookies|rate-limit|Requested content is not available/i.test(stderr)) {
    return "Couldn't download the audio. The video may be private or blocked.";
  }
  if (/duration/i.test(stderr) || /max-filesize|File is larger/i.test(stderr)) {
    return "This video is too long to transcribe, and it has no captions.";
  }
  return "Couldn't download the audio. The video may be private, region-locked, or removed.";
}
