import assert from "node:assert/strict";
import { validateDraft } from "./validate.ts";

const good = validateDraft({
  dishName: "Tomato spaghetti",
  summary: "Pasta in a cooked tomato sauce.",
  servings: { count: 2, label: "plates" },
  totalTimeMin: 30,
  confidence: "medium",
  notARecipe: { flag: false, reason: null },
  assumptions: ["Chili amount was not stated."],
  warnings: [],
  ingredients: [
    {
      id: "pasta",
      name: "spaghetti",
      quantity: 200,
      unit: "g",
      preparation: null,
      kind: "measured",
      raw: "200g spaghetti",
      stepIds: ["boil", "missing"],
    },
    {
      name: "chili",
      quantity: "some",
      kind: "estimated",
      raw: "some chili",
    },
  ],
  steps: [
    {
      id: "boil",
      instruction: "Boil the spaghetti until just tender.",
      ingredientIds: ["pasta", "ghost"],
      timer: { seconds: 480, label: "Pasta" },
      timestampSec: 40,
    },
  ],
});

assert.equal(good.ok, true);
if (good.ok) {
  assert.equal(good.draft.ingredients[0].stepIds.length, 1);
  assert.equal(good.draft.ingredients[1].quantity, null);
  assert.equal(good.draft.steps[0].ingredientIds.length, 1);
  assert.equal(good.draft.steps[0].timer?.seconds, 480);
}

const halves = validateDraft({
  dishName: "Seasoning",
  ingredients: [
    { name: "salt", quantity: 1, unit: "tsp", kind: "measured", raw: "1/2 tsp Salt" },
    { name: "tomatoes", quantity: 4, unit: null, kind: "measured", raw: "4-6 Tomatoes" },
  ],
  steps: [{ instruction: "Season the sauce." }],
});
assert.equal(halves.ok, true);
if (halves.ok) {
  assert.equal(halves.draft.ingredients[0].quantity, 0.5);
  assert.equal(halves.draft.ingredients[1].kind, "estimated");
}

const empty = validateDraft({ dishName: "Nope", ingredients: [], steps: [] });
assert.equal(empty.ok, false);

const refused = validateDraft({
  dishName: "A vlog",
  notARecipe: { flag: true, reason: "This is a kitchen tour, not a recipe." },
  ingredients: [],
  steps: [],
});
assert.equal(refused.ok, true);

console.log("validate tests ok");
