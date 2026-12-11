import assert from "node:assert/strict";
import { parseModelJson } from "./structure.ts";

const cutOff = `{
  "dishName": "Butter Chicken",
  "summary": "Creamy tomato chicken.",
  "steps": [
    {"id": "onion", "instruction": "Saute the onions until brown."},
    {"id": "next", "instruction": "Add the toma`;

const parsed = parseModelJson(cutOff);
assert.equal(parsed.ok, true);
if (parsed.ok) {
  const value = parsed.value as { dishName: string; steps: Array<{ instruction: string }> };
  assert.equal(value.dishName, "Butter Chicken");
  assert.equal(value.steps[0].instruction, "Saute the onions until brown.");
}

const wrapped = "Here is the recipe:\n```json\n{\"dishName\":\"Soup\",\"steps\":[{\"instruction\":\"Simmer.\"}]}\n```";
const fenced = parseModelJson(wrapped);
assert.equal(fenced.ok, true);

console.log("json tests ok");
