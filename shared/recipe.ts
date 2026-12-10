export type Platform = "youtube" | "instagram";

export type IngredientKind = "measured" | "estimated" | "to_taste" | "unspecified";

export type Confidence = "high" | "medium" | "low";

export type Ingredient = {
  id: string;
  name: string;
  quantity: number | null;
  unit: string | null;
  preparation: string | null;
  kind: IngredientKind;
  raw: string;
  stepIds: string[];
};

export type StepTimer = {
  seconds: number;
  label: string;
};

export type Equipment = "gas" | "induction";

export type PrepTask = {
  id: string;
  task: string;
};

export type StepHeat = {
  gas: string | null;
  induction: string | null;
};

export type Step = {
  id: string;
  instruction: string;
  ingredientIds: string[];
  timer: StepTimer | null;
  timestampSec: number | null;
  parallelNote: string | null;
  visualUncertainty: boolean;
  heat: StepHeat;
  doneness: string | null;
  vessel: string | null;
};

export type Recipe = {
  id: string;
  source: {
    platform: Platform;
    url: string;
    videoId: string;
    title: string;
    author: string | null;
    durationSec: number | null;
    thumbnail: string | null;
  };
  dishName: string;
  summary: string;
  servings: { count: number; label: string } | null;
  totalTimeMin: number | null;
  prepMin: number | null;
  cookMin: number | null;
  utensils: string[];
  longPrep: PrepTask[];
  shortPrep: PrepTask[];
  ingredients: Ingredient[];
  steps: Step[];
  assumptions: string[];
  warnings: string[];
  notARecipe: { flag: boolean; reason: string | null };
  readFrom: string;
  confidence: Confidence;
};

export type CookProgress = {
  screen: "prep" | "cook" | "done";
  stepIndex: number;
  checked: string[];
  servings: number | null;
  equipment: Equipment;
  donePrep: string[];
};

export function defaultProgress(recipe: Recipe): CookProgress {
  return {
    screen: "prep",
    stepIndex: 0,
    checked: [],
    servings: recipe.servings?.count ?? null,
    equipment: "gas",
    donePrep: [],
  };
}

export function normalizeRecipe(recipe: Recipe): Recipe {
  return {
    ...recipe,
    prepMin: recipe.prepMin ?? null,
    cookMin: recipe.cookMin ?? null,
    utensils: recipe.utensils ?? [],
    longPrep: recipe.longPrep ?? [],
    shortPrep: recipe.shortPrep ?? [],
    steps: (recipe.steps ?? []).map((step) => ({
      ...step,
      heat: step.heat ?? { gas: null, induction: null },
      doneness: step.doneness ?? null,
      vessel: step.vessel ?? null,
    })),
  };
}

export function heatLine(step: Step, equipment: Equipment): string | null {
  const line = equipment === "induction" ? step.heat?.induction : step.heat?.gas;
  return line || null;
}

const FRACTIONS: Array<[number, string]> = [
  [0.125, "⅛"],
  [0.25, "¼"],
  [0.333, "⅓"],
  [0.375, "⅜"],
  [0.5, "½"],
  [0.625, "⅝"],
  [0.667, "⅔"],
  [0.75, "¾"],
  [0.875, "⅞"],
];

export function formatQuantity(value: number): string {
  if (!Number.isFinite(value)) return "";
  const n = Math.abs(value);
  const whole = Math.floor(n + 1e-8);
  const frac = n - whole;
  if (frac < 0.04) return String(whole);

  let best = FRACTIONS[0];
  let bestDiff = Infinity;
  for (const candidate of FRACTIONS) {
    const diff = Math.abs(candidate[0] - frac);
    if (diff < bestDiff) {
      best = candidate;
      bestDiff = diff;
    }
  }
  if (bestDiff > 0.05) {
    const rounded = Math.round(n * 10) / 10;
    return String(rounded);
  }
  if (whole === 0) return best[1];
  return `${whole} ${best[1]}`;
}

function usesFractions(unit: string | null): boolean {
  const u = (unit ?? "").toLowerCase();
  if (!u) return true;
  return /cup|tbsp|tsp|tablespoon|teaspoon/.test(u);
}

function trimNumber(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return String(rounded);
}

export function scaledQuantity(
  ingredient: Ingredient,
  factor: number,
): number | null {
  if (ingredient.quantity == null) return null;
  if (ingredient.kind !== "measured") return ingredient.quantity;
  return ingredient.quantity * factor;
}

export function formatIngredientAmount(
  ingredient: Ingredient,
  factor: number,
): string {
  if (ingredient.kind === "to_taste") return "to taste";
  const quantity = scaledQuantity(ingredient, factor);
  if (quantity == null) return "";
  const shown = usesFractions(ingredient.unit)
    ? formatQuantity(quantity)
    : trimNumber(quantity);
  return [shown, ingredient.unit].filter(Boolean).join(" ");
}

export function servingsFactor(recipe: Recipe, servings: number | null): number {
  if (!recipe.servings || !servings || recipe.servings.count <= 0) return 1;
  return servings / recipe.servings.count;
}

export function formatClock(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds + 0.15));
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${minutes}:${rest.toString().padStart(2, "0")}`;
}

export function sourceAt(recipe: Recipe, timestampSec: number | null): string | null {
  if (!recipe.source.url || recipe.source.videoId === "sample") return null;
  if (recipe.source.platform === "instagram" || timestampSec == null) {
    return recipe.source.url;
  }
  const url = new URL(recipe.source.url);
  url.searchParams.set("t", String(Math.max(0, Math.floor(timestampSec))));
  return url.toString();
}
