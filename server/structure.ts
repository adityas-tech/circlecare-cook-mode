import type { Recipe } from "../shared/recipe.ts";
import { validateDraft } from "../shared/validate.ts";
import type { YoutubeSource } from "./youtube.ts";

export type CostLine = {
  model: string;
  promptTokens: number;
  completionTokens: number;
  usd: number;
};

const PRICES: Record<string, { prompt: number; completion: number }> = {
  "google/gemini-2.5-flash-lite": { prompt: 0.0000001, completion: 0.0000004 },
  "google/gemini-3.1-flash-lite": { prompt: 0.00000025, completion: 0.0000015 },
  "google/gemini-3.5-flash-lite": { prompt: 0.0000003, completion: 0.0000025 },
};

const SYSTEM = `You turn a cooking video into a recipe a home cook can follow without rewatching.
Return one JSON object and nothing else.

Rules:
- Use only ingredients and steps that were said or written. Do not add staples that were never mentioned.
- Never invent a precise quantity. If they said "a splash" or "some", either leave quantity null and kind "unspecified", or set kind "estimated", keep their words in raw, and say so in assumptions.
- kind "measured" only when a number was stated. "to_taste" when they said to taste, or salt/pepper/lime with no number. "unspecified" when there is no amount and you did not guess one.
- Steps go in cook order, not edit order. A garnish shown first comes last.
- Drop greetings, subscribe pitches, and sponsorships. Keep technique that changes the outcome.
- timer is required when they named a duration, including "a few minutes" (use 180). seconds is an integer. label is what is being timed, two words max. null only when no time was said or implied.
- timestampSec is the caption start, in seconds, of that step. null if you cannot tell.
- parallelNote only when they tell the cook to do something while waiting, or the step has a stated timer of at least 3 minutes and they named a next prep. Do not invent busywork.
- visualUncertainty true when the step is mostly shown and not said.
- longPrep is only for something that must happen hours ahead and was actually said: soaking, overnight marinating, fermenting, making a starter. Empty array if they never said it. Do not invent a soak.
- shortPrep is only for a stated wait before the stove: thawing, preheating, par-boiling, a short marinade. Empty if not said.
- utensils is only equipment they named.
- heat.gas and heat.induction only on steps that use heat. Translate a named flame to watts for induction (low about 500W, medium about 1000W, high about 1800W). Both null if the step is just chopping or resting.
- doneness is a sensory cue they stated, such as "oil separates" or "shrimp just opaque". null if they did not say how to tell it is done.
- vessel is the pan or cooker they named, else null.
- prepMin includes washing and chopping only if they implied it. null if you would be guessing. cookMin is active cooking, null if unstated.
- If this is not a recipe, set notARecipe.flag true, give a one-sentence reason, and return empty ingredients and steps.
- If several dishes appear, cook the one they actually made. Name the others in warnings. Do not merge them.
- confidence is high when quantities and steps are clear, medium when some amounts are estimated, low when the text is thin.
- ids are short slugs. ingredient.stepIds and step.ingredientIds must refer to each other.
- raw is the original phrase, not your rewrite.
- If it is a recipe, steps must be a non-empty array. Each step needs instruction. Do not put the method anywhere else.
- One or two sentences per step. Do not repeat the ingredient list in prose.
- At most 12 steps. One short sentence per instruction. Do not repeat the ingredient list.
- Return minified JSON on a single line. No markdown, no pretty printing, no commentary.

Shape:
{"dishName":"","summary":"","servings":{"count":2,"label":"servings"},"totalTimeMin":30,"prepMin":15,"cookMin":20,"utensils":["skillet"],"longPrep":[],"shortPrep":[{"id":"thaw","task":"Thaw the shrimp if frozen."}],"confidence":"high","notARecipe":{"flag":false,"reason":null},"assumptions":[],"warnings":[],"ingredients":[{"id":"garlic","name":"garlic","quantity":3,"unit":"cloves","preparation":"sliced","kind":"measured","raw":"3 cloves garlic","stepIds":["soften"]}],"steps":[{"id":"soften","instruction":"Cook the garlic until it smells sweet.","ingredientIds":["garlic"],"timer":{"seconds":60,"label":"Garlic"},"timestampSec":40,"parallelNote":null,"visualUncertainty":false,"heat":{"gas":"Medium flame","induction":"1000W"},"doneness":"Garlic smells sweet, not brown.","vessel":"skillet"}]}`;

export async function structureFromYoutube(source: YoutubeSource): Promise<{ recipe: Recipe; cost: CostLine }> {
  const words = usefulWords(source);
  if (words < 25) {
    throw new Error("This video has no captions and almost no description.");
  }

  const model = process.env.OPENROUTER_MODEL || "google/gemini-2.5-flash-lite";
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new Error("The structuring model is not configured.");

  const user = buildUserPrompt(source);
  let lastError = "The model did not return a recipe.";
  let cost = emptyCost(model);

  for (let attempt = 0; attempt < 2; attempt++) {
    const prompt =
      attempt === 0
        ? user
        : `${user}\n\nYour previous reply was invalid: ${lastError}\nReturn corrected minified JSON only, at most 10 steps, one sentence each. No markdown.`;
    const result = await complete(key, model, prompt);
    cost = addCost(cost, result.cost);
    const parsed = parseModelJson(result.text);
    if (!parsed.ok) {
      lastError = parsed.error;
      console.log(`bad-json len=${result.text.length} head=${result.text.slice(0, 180)} tail=${result.text.slice(-180)}`);
      continue;
    }
    const draft = validateDraft(parsed.value);
    if (!draft.ok) {
      lastError = draft.error;
      continue;
    }
    logCost(cost, source.videoId);
    return {
      cost,
      recipe: {
        id: `${source.platform === "instagram" ? "ig" : "yt"}-${source.videoId}`,
        source: {
          platform: source.platform,
          url: source.url,
          videoId: source.videoId,
          title: source.title,
          author: source.author,
          durationSec: source.durationSec,
          thumbnail: source.thumbnail,
        },
        readFrom: describeSource(source),
        ...draft.draft,
      },
    };
  }

  logCost(cost, source.videoId);
  throw new Error(
    lastError === "Response was not JSON."
      ? "That video's recipe came back incomplete. Try the link again."
      : lastError,
  );
}

function buildUserPrompt(source: YoutubeSource): string {
  const lines = compressCaptions(source.captions);
  return `Title: ${source.title}
Channel: ${source.author ?? "unknown"}
Duration seconds: ${source.durationSec ?? "unknown"}

Description:
${source.description.slice(0, 4000) || "(none)"}

Captions, with start time in seconds:
${lines || "(none)"}`;
}

function describeSource(source: YoutubeSource): string {
  const heard = source.captionLanguage === "transcript";
  const wrote = source.description.trim().split(/\s+/).filter(Boolean).length > 12;
  if (source.captionLanguage === "frames") return "A few frames";
  if (source.platform === "instagram") {
    if (heard && wrote) return "Reel caption and audio";
    if (heard) return "Audio";
    return "Reel caption";
  }
  if (heard) return "Audio";
  if (source.captions.length > 0) return "YouTube captions and description";
  return "YouTube description";
}

function compressCaptions(lines: YoutubeSource["captions"]): string {
  const buckets: Array<{ start: number; text: string[] }> = [];
  for (const line of lines.slice(0, 800)) {
    const last = buckets.at(-1);
    if (!last || line.startSec - last.start > 25) {
      buckets.push({ start: Math.floor(line.startSec), text: [line.text] });
    } else {
      last.text.push(line.text);
    }
  }
  return buckets.map((bucket) => `[${bucket.start}] ${bucket.text.join(" ")}`).join("\n");
}

function usefulWords(source: YoutubeSource): number {
  return `${source.description} ${source.captionText}`.split(/\s+/).filter(Boolean).length;
}

async function complete(key: string, model: string, user: string): Promise<{ text: string; cost: CostLine }> {
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      authorization: `Bearer ${key}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model,
      temperature: 0.1,
      max_tokens: 12000,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM },
        { role: "user", content: user },
      ],
    }),
  });
  const body = (await response.json()) as {
    error?: { message?: string };
    choices?: Array<{ message?: { content?: string } }>;
    usage?: { prompt_tokens?: number; completion_tokens?: number; cost?: number };
  };
  if (!response.ok) {
    throw new Error(body.error?.message || "The model call failed.");
  }
  const usage = body.usage ?? {};
  const price = PRICES[model];
  const usd =
    typeof usage.cost === "number"
      ? usage.cost
      : price
        ? (usage.prompt_tokens ?? 0) * price.prompt + (usage.completion_tokens ?? 0) * price.completion
        : 0;
  return {
    text: body.choices?.[0]?.message?.content ?? "",
    cost: {
      model,
      promptTokens: usage.prompt_tokens ?? 0,
      completionTokens: usage.completion_tokens ?? 0,
      usd,
    },
  };
}

export function parseModelJson(text: string): { ok: true; value: unknown } | { ok: false; error: string } {
  const cleaned = text.trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
  const start = cleaned.indexOf("{");
  if (start < 0) return { ok: false, error: "Response was not JSON." };
  const body = cleaned.slice(start);
  const end = body.lastIndexOf("}");
  const candidates = [body, end > 0 ? body.slice(0, end + 1) : "", repairTruncatedJson(body)];
  for (const candidate of candidates) {
    if (!candidate) continue;
    try {
      return { ok: true, value: JSON.parse(candidate) };
    } catch {
      // A cut-off reply is repaired below, or retried by the caller.
    }
  }
  return { ok: false, error: "Response was not JSON." };
}

function repairTruncatedJson(input: string): string {
  let out = "";
  const stack: string[] = [];
  let inString = false;
  let escape = false;
  let expect: "value" | "key" | "colon" | "comma" = "value";

  const dropDangling = () => {
    out = out.replace(/,\s*$/, "");
    if (expect === "colon") out = out.replace(/,?\s*"[^"]*"\s*$/, "");
    else if (expect === "value") out = out.replace(/:\s*$/, ": null");
  };

  for (const ch of input) {
    if (inString) {
      out += ch;
      if (escape) {
        escape = false;
        continue;
      }
      if (ch === "\\") {
        escape = true;
        continue;
      }
      if (ch === '"') {
        inString = false;
        expect = expect === "key" ? "colon" : "comma";
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
      out += ch;
      continue;
    }
    if (ch === "{") {
      stack.push("{");
      out += ch;
      expect = "key";
      continue;
    }
    if (ch === "[") {
      stack.push("[");
      out += ch;
      expect = "value";
      continue;
    }
    if (ch === "}" || ch === "]") {
      if (stack.length) stack.pop();
      out += ch;
      expect = "comma";
      continue;
    }
    if (ch === ":") {
      out += ch;
      expect = "value";
      continue;
    }
    if (ch === ",") {
      out += ch;
      expect = stack.at(-1) === "[" ? "value" : "key";
      continue;
    }
    if (/\s/.test(ch)) {
      out += ch;
      continue;
    }
    out += ch;
    if (expect === "value") expect = "comma";
  }

  if (inString) {
    out += '"';
    expect = expect === "key" ? "colon" : "comma";
  }
  dropDangling();
  while (stack.length) {
    dropDangling();
    out += stack.pop() === "{" ? "}" : "]";
    expect = "comma";
  }
  return out.replace(/,\s*([}\]])/g, "$1");
}

function emptyCost(model: string): CostLine {
  return { model, promptTokens: 0, completionTokens: 0, usd: 0 };
}

function addCost(left: CostLine, right: CostLine): CostLine {
  return {
    model: right.model,
    promptTokens: left.promptTokens + right.promptTokens,
    completionTokens: left.completionTokens + right.completionTokens,
    usd: left.usd + right.usd,
  };
}

function logCost(cost: CostLine, videoId: string) {
  console.log(
    `cost model=${cost.model} prompt=${cost.promptTokens} completion=${cost.completionTokens} usd=${cost.usd.toFixed(6)} video=${videoId}`,
  );
}
