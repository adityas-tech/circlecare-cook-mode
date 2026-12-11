import { mkdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import type { Recipe } from "../shared/recipe.ts";

const DAY_MS = 24 * 60 * 60 * 1000;
const CACHE_MS = 14 * DAY_MS;

export type Store = {
  getRecipe: (videoId: string) => Recipe | null;
  saveRecipe: (videoId: string, recipe: Recipe, usd: number, ip: string) => void;
  noteSpend: (videoId: string, usd: number, ip: string) => void;
  spentToday: () => number;
  jobsToday: () => number;
  jobsThisHour: (ip: string) => number;
};

export function openStore(path = process.env.COOK_MODE_DB || "data/cook-mode.sqlite"): Store {
  if (path !== ":memory:") mkdirSync("data", { recursive: true });
  const db = new DatabaseSync(path);
  db.exec(`
    CREATE TABLE IF NOT EXISTS recipes (
      video_id TEXT PRIMARY KEY,
      payload TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      video_id TEXT NOT NULL,
      ip TEXT NOT NULL,
      usd REAL NOT NULL,
      created_at INTEGER NOT NULL
    );
  `);

  return {
    getRecipe(videoId) {
      const row = db.prepare("SELECT payload, created_at FROM recipes WHERE video_id = ?").get(videoId) as
        | { payload: string; created_at: number }
        | undefined;
      if (!row) return null;
      if (Date.now() - row.created_at > CACHE_MS) {
        db.prepare("DELETE FROM recipes WHERE video_id = ?").run(videoId);
        return null;
      }
      return JSON.parse(row.payload) as Recipe;
    },
    saveRecipe(videoId, recipe, usd, ip) {
      const now = Date.now();
      db.prepare(
        "INSERT INTO recipes (video_id, payload, created_at) VALUES (?, ?, ?) ON CONFLICT(video_id) DO UPDATE SET payload = excluded.payload, created_at = excluded.created_at",
      ).run(videoId, JSON.stringify(recipe), now);
      db.prepare("INSERT INTO jobs (video_id, ip, usd, created_at) VALUES (?, ?, ?, ?)").run(videoId, ip, usd, now);
    },
    noteSpend(videoId, usd, ip) {
      db.prepare("INSERT INTO jobs (video_id, ip, usd, created_at) VALUES (?, ?, ?, ?)").run(
        videoId,
        ip,
        usd,
        Date.now(),
      );
    },
    spentToday() {
      const row = db.prepare("SELECT COALESCE(SUM(usd), 0) AS usd FROM jobs WHERE created_at >= ?").get(startOfDay()) as {
        usd: number;
      };
      return row.usd;
    },
    jobsToday() {
      const row = db.prepare("SELECT COUNT(*) AS n FROM jobs WHERE created_at >= ?").get(startOfDay()) as { n: number };
      return row.n;
    },
    jobsThisHour(ip) {
      const row = db.prepare("SELECT COUNT(*) AS n FROM jobs WHERE ip = ? AND created_at >= ?").get(ip, Date.now() - 60 * 60 * 1000) as {
        n: number;
      };
      return row.n;
    },
  };
}

function startOfDay() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
}

export function spendGuard(store: Store, ip: string): string | null {
  const cap = Number(process.env.DAILY_SPEND_CAP_USD || 2);
  const dailyJobs = Number(process.env.DAILY_JOB_LIMIT || 60);
  const hourly = Number(process.env.HOURLY_IP_LIMIT || 12);
  if (store.spentToday() >= cap) {
    return "The daily budget for new videos is used up. One already cooked still opens.";
  }
  if (store.jobsToday() >= dailyJobs) {
    return "Too many new videos today. One already cooked still opens.";
  }
  if (store.jobsThisHour(ip) >= hourly) {
    return "Too many new videos from this network. Try again in a bit.";
  }
  return null;
}
