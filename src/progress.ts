import { normalizeRecipe, type CookProgress, type Recipe } from "../shared/recipe";

const keyFor = (id: string) => `cook-mode:${id}`;
const recipeKey = (id: string) => `cook-mode:recipe:${id}`;
const ACTIVE = "cook-mode:active";

export function rememberRecipe(recipe: Recipe) {
  localStorage.setItem(recipeKey(recipe.id), JSON.stringify(recipe));
  localStorage.setItem(ACTIVE, recipe.id);
  const ids = listRecentIds().filter((id) => id !== recipe.id);
  ids.unshift(recipe.id);
  localStorage.setItem("cook-mode:recent", JSON.stringify(ids.slice(0, 6)));
}

export function listRecent(): Recipe[] {
  return listRecentIds()
    .map((id) => loadStored(id))
    .filter((recipe): recipe is Recipe => recipe != null);
}

function listRecentIds(): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem("cook-mode:recent") || "[]");
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

function loadStored(id: string): Recipe | null {
  try {
    const raw = localStorage.getItem(recipeKey(id));
    return raw ? normalizeRecipe(JSON.parse(raw) as Recipe) : null;
  } catch {
    return null;
  }
}

export function clearActive() {
  localStorage.removeItem(ACTIVE);
}

export function loadActiveRecipe(): Recipe | null {
  try {
    const id = localStorage.getItem(ACTIVE);
    if (!id) return null;
    const raw = localStorage.getItem(recipeKey(id));
    if (!raw) return null;
    return normalizeRecipe(JSON.parse(raw) as Recipe);
  } catch {
    return null;
  }
}

export function loadProgress(id: string): CookProgress | null {
  try {
    const raw = localStorage.getItem(keyFor(id));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CookProgress;
    if (!parsed || !Array.isArray(parsed.checked)) return null;
    if (parsed.screen !== "prep" && parsed.screen !== "cook" && parsed.screen !== "done") {
      return null;
    }
    return {
      ...parsed,
      equipment: parsed.equipment === "induction" ? "induction" : "gas",
      donePrep: Array.isArray(parsed.donePrep) ? parsed.donePrep : [],
    };
  } catch {
    return null;
  }
}

export function saveProgress(id: string, progress: CookProgress) {
  localStorage.setItem(keyFor(id), JSON.stringify(progress));
}
