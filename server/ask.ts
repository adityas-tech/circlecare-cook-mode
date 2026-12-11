const NOT_SURE = "I'm not sure. The video didn't cover that. Check the original recipe.";

export type CookQuestion = {
  question: string;
  dish: string;
  step: string;
  heat: string;
  doneness: string;
  ingredients: string[];
  steps: string[];
};

export async function answerCook(input: CookQuestion): Promise<string> {
  const key = process.env.OPENROUTER_API_KEY;
  const question = input.question.replace(/\s+/g, " ").trim().slice(0, 280);
  if (!key || question.length < 2) return NOT_SURE;
  const model = process.env.OPENROUTER_ASK_MODEL || "google/gemini-3.1-flash-lite";
  const recipe = [
    `Dish: ${input.dish || "Unknown"}`,
    `Current step: ${input.step || "Unknown"}`,
    input.heat ? `Heat named in the video: ${input.heat}` : "Heat: not named",
    input.doneness ? `Done when: ${input.doneness}` : "",
    `Ingredients: ${(input.ingredients || []).slice(0, 30).join("; ") || "none listed"}`,
    `Other steps: ${(input.steps || []).slice(0, 12).join(" | ") || "none"}`,
  ]
    .filter(Boolean)
    .join("\n");

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    signal: AbortSignal.timeout(12_000),
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      max_tokens: 120,
      messages: [
        {
          role: "system",
          content:
            "You are in the kitchen with the cook. Answer in one or two short spoken sentences, no markdown. Use only the recipe. Do not invent a substitute, time, temperature, or technique. If they ask to add or change something the video never mentioned, or you are not sure, say exactly: I'm not sure. The video didn't cover that. Check the original recipe.",
        },
        { role: "user", content: `${recipe}\n\nCook asked: ${question}` },
      ],
    }),
  });
  if (!response.ok) return NOT_SURE;
  const body = (await response.json()) as { choices?: Array<{ message?: { content?: string } }> };
  const text = (body.choices?.[0]?.message?.content || "").replace(/\s+/g, " ").trim();
  if (!text || text.length > 420) return NOT_SURE;
  return text;
}

export { NOT_SURE };
