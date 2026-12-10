import type { Confidence, Ingredient, IngredientKind, Recipe, Step } from "./recipe.ts";

const KINDS = new Set<IngredientKind>(["measured", "estimated", "to_taste", "unspecified"]);

export type DraftRecipe = Omit<Recipe, "id" | "source" | "readFrom">;

export function validateDraft(input: unknown): { ok: true; draft: DraftRecipe } | { ok: false; error: string } {
  if (!input || typeof input !== "object") return { ok: false, error: "Response was not an object." };
  const raw = input as Record<string, unknown>;

  const notARecipe = readNotARecipe(raw.notARecipe);
  const dishName = stringOf(raw.dishName) || (notARecipe.flag ? "Not a recipe" : "");
  if (!dishName) return { ok: false, error: "Missing dishName." };

  const ingredients = readIngredients(raw.ingredients);
  const steps = readSteps(raw.steps ?? raw.method ?? raw.instructions ?? raw.directions, new Set(ingredients.map((item) => item.id)));
  if (!notARecipe.flag && steps.length === 0) {
    return { ok: false, error: "A recipe needs at least one step in steps[].instruction." };
  }

  const knownSteps = new Set(steps.map((step) => step.id));
  for (const ingredient of ingredients) {
    ingredient.stepIds = ingredient.stepIds.filter((id) => knownSteps.has(id));
  }

  return {
    ok: true,
    draft: {
      dishName,
      summary: stringOf(raw.summary),
      servings: readServings(raw.servings),
      totalTimeMin: positiveNumber(raw.totalTimeMin),
      ingredients,
      steps,
      prepMin: positiveNumber(raw.prepMin),
      cookMin: positiveNumber(raw.cookMin) ?? positiveNumber(raw.totalTimeMin),
      utensils: stringList(raw.utensils),
      longPrep: readTasks(raw.longPrep),
      shortPrep: readTasks(raw.shortPrep),
      assumptions: stringList(raw.assumptions),
      warnings: stringList(raw.warnings),
      notARecipe,
      confidence: readConfidence(raw.confidence, ingredients),
    },
  };
}

function readIngredients(value: unknown): Ingredient[] {
  if (!Array.isArray(value)) return [];
  const used = new Set<string>();
  const ingredients: Ingredient[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const row = item as Record<string, unknown>;
    const name = stringOf(row.name);
    if (!name) continue;
    let id = slug(stringOf(row.id) || name);
    while (used.has(id)) id = `${id}-2`;
    used.add(id);
    let kind = KINDS.has(row.kind as IngredientKind) ? (row.kind as IngredientKind) : "unspecified";
    let quantity = kind === "to_taste" ? null : numberOrNull(row.quantity);
    let unit = stringOf(row.unit) || null;
    const rawText = stringOf(row.raw) || name;
    const parsed = kind === "to_taste" ? null : parseRawAmount(rawText);
    if (parsed) {
      const modelMissedFraction = parsed.quantity < 1 && quantity != null && quantity >= 1 && rawText.includes("/");
      if (quantity == null || modelMissedFraction) quantity = parsed.quantity;
      if (!unit && parsed.unit) unit = parsed.unit;
      if (parsed.range) kind = "estimated";
    }
    ingredients.push({
      id,
      name,
      quantity,
      unit: quantity == null ? null : unit,
      preparation: stringOf(row.preparation) || null,
      kind: quantity == null && kind !== "to_taste" ? "unspecified" : kind,
      raw: rawText,
      stepIds: stringList(row.stepIds),
    });
  }
  return ingredients;
}

function readSteps(value: unknown, ingredientIds: Set<string>): Step[] {
  if (!Array.isArray(value)) return [];
  const used = new Set<string>();
  const steps: Step[] = [];
  for (const item of value) {
    if (typeof item === "string") {
      const instruction = item.trim();
      if (!instruction) continue;
      steps.push(blankStep(`step-${steps.length + 1}`, instruction));
      continue;
    }
    if (!item || typeof item !== "object") continue;
    const row = item as Record<string, unknown>;
    const instruction = stringOf(row.instruction) || stringOf(row.text) || stringOf(row.step);
    if (!instruction) continue;
    let id = slug(stringOf(row.id) || `step-${steps.length + 1}`);
    while (used.has(id)) id = `${id}-2`;
    used.add(id);
    const seconds = row.timer && typeof row.timer === "object" ? positiveNumber((row.timer as Record<string, unknown>).seconds) : null;
    steps.push({
      id,
      instruction,
      ingredientIds: stringList(row.ingredientIds).filter((ingredientId) => ingredientIds.has(ingredientId)),
      timer: seconds ? { seconds: Math.round(seconds), label: stringOf((row.timer as Record<string, unknown>).label) || "Timer" } : null,
      timestampSec: numberOrNull(row.timestampSec),
      parallelNote: parallelNoteFor(row, seconds),
      visualUncertainty: row.visualUncertainty === true,
      heat: readHeat(row.heat),
      doneness: stringOf(row.doneness) || null,
      vessel: stringOf(row.vessel) || null,
    });
  }
  return steps;
}

function blankStep(id: string, instruction: string): Step {
  return {
    id,
    instruction,
    ingredientIds: [],
    timer: null,
    timestampSec: null,
    parallelNote: null,
    visualUncertainty: false,
    heat: { gas: null, induction: null },
    doneness: null,
    vessel: null,
  };
}

function readTasks(value: unknown): Array<{ id: string; task: string }> {
  if (!Array.isArray(value)) return [];
  const tasks = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const row = item as Record<string, unknown>;
    const task = stringOf(row.task);
    if (!task) continue;
    tasks.push({ id: slug(stringOf(row.id) || task), task });
  }
  return tasks;
}

function readHeat(value: unknown): { gas: string | null; induction: string | null } {
  if (!value || typeof value !== "object") return { gas: null, induction: null };
  const row = value as Record<string, unknown>;
  return {
    gas: stringOf(row.gas) || null,
    induction: stringOf(row.induction) || null,
  };
}

function parallelNoteFor(row: Record<string, unknown>, seconds: number | null): string | null {
  const note = stringOf(row.parallelNote);
  if (note) return note;
  if (seconds != null && seconds >= 180) return null;
  return null;
}

function readServings(value: unknown): { count: number; label: string } | null {
  if (typeof value === "number" && value > 0) return { count: Math.round(value), label: "servings" };
  if (!value || typeof value !== "object") return null;
  const count = positiveNumber((value as Record<string, unknown>).count);
  if (!count) return null;
  return { count: Math.round(count), label: stringOf((value as Record<string, unknown>).label) || "servings" };
}

function readNotARecipe(value: unknown): { flag: boolean; reason: string | null } {
  if (!value || typeof value !== "object") return { flag: false, reason: null };
  const row = value as Record<string, unknown>;
  return { flag: row.flag === true, reason: stringOf(row.reason) || null };
}

function readConfidence(value: unknown, ingredients: Ingredient[]): Confidence {
  if (value === "high" || value === "medium" || value === "low") return value;
  return ingredients.some((item) => item.kind === "estimated" || item.kind === "unspecified") ? "medium" : "high";
}

function stringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map(stringOf).filter(Boolean);
}

function stringOf(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function numberOrNull(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) return Number(value);
  return null;
}

function positiveNumber(value: unknown): number | null {
  const n = numberOrNull(value);
  return n != null && n > 0 ? n : null;
}

function parseRawAmount(raw: string): { quantity: number; unit: string | null; range: boolean } | null {
  const fraction = raw.match(/^(\d+)\s*\/\s*(\d+)/);
  if (fraction) {
    const denominator = Number(fraction[2]);
    if (!denominator) return null;
    return { quantity: Number(fraction[1]) / denominator, unit: unitAfter(raw, fraction[0].length), range: false };
  }
  const range = raw.match(/^(\d+(?:\.\d+)?)\s*(?:-|to)\s*(\d+(?:\.\d+)?)/i);
  if (range) {
    return { quantity: Number(range[1]), unit: unitAfter(raw, range[0].length), range: true };
  }
  const article = raw.match(/^an?\s+(cup|tbsp|tsp|tablespoon|teaspoon)s?\b/i);
  if (article) return { quantity: 1, unit: article[1].toLowerCase(), range: false };
  return null;
}

function unitAfter(raw: string, index: number): string | null {
  const match = raw.slice(index).match(/^\s*(cups?|tbsp|tsp|tablespoons?|teaspoons?|g|kg|ml|l)\b/i);
  return match ? match[1].toLowerCase() : null;
}

function slug(value: string): string {
  const cleaned = value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return cleaned || "item";
}
