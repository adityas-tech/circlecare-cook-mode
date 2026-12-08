import assert from "node:assert/strict";
import type { Recipe } from "../shared/recipe.ts";
import { openStore, spendGuard } from "./store.ts";

const store = openStore(":memory:");
const recipe = { id: "yt-abc", dishName: "Soup" } as Recipe;

assert.equal(store.getRecipe("abc"), null);
store.saveRecipe("abc", recipe, 0.002, "1.1.1.1");
assert.equal(store.getRecipe("abc")?.dishName, "Soup");
assert.equal(store.spentToday(), 0.002);
assert.equal(store.jobsToday(), 1);
assert.equal(store.jobsThisHour("1.1.1.1"), 1);
assert.equal(spendGuard(store, "1.1.1.1"), null);

process.env.DAILY_SPEND_CAP_USD = "0.001";
assert.match(spendGuard(store, "9.9.9.9") ?? "", /budget/);
process.env.DAILY_SPEND_CAP_USD = "2";

console.log("store tests ok");
