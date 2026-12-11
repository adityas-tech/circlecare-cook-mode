import assert from "node:assert/strict";
import { isBotWall } from "./youtube.ts";
import { pageTextFromResponses, usablePageText } from "./youtube-page.ts";

assert.equal(isBotWall("Sign in to confirm you’re not a bot"), true);
assert.equal(isBotWall("This video is private"), false);

const text = pageTextFromResponses({
  output: [
    {
      type: "openrouter:web_fetch",
      content:
        "Boil 4-6 tomatoes for 4 minutes, peel them, and blend them smooth. Heat 1 tablespoon oil, add 1 tablespoon garlic, 1 onion, and 1/2 tsp salt. Simmer the sauce 10 minutes until it thickens and the oil starts to separate from the masala. Boil the pasta until just tender, then toss it through the sauce for 2 minutes.",
    },
    { type: "message", content: [{ type: "output_text", text: "summary" }] },
  ],
});
assert.match(text, /1\/2 tsp salt/);
assert.equal(usablePageText(text), true);
assert.equal(usablePageText("Sign in to confirm you’re not a bot " + "word ".repeat(50)), false);
assert.equal(usablePageText("too short"), false);

console.log("youtube page tests ok");
