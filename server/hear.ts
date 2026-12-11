export type Heard = {
  transcript: string;
  action: "next" | "back" | "repeat" | "stop" | "timer" | "pause" | "prep" | "cook" | "answer" | "ignore";
  say: string;
};

const ACTIONS = new Set(["next", "back", "repeat", "stop", "timer", "pause", "prep", "cook", "answer", "ignore"]);

export async function hearCook(input: {
  wavBase64: string;
  dish: string;
  step: string;
  heat: string;
  doneness: string;
  ingredients: string[];
  steps: string[];
  justSaid: string;
}): Promise<Heard> {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) return { transcript: "", action: "ignore", say: "" };
  const model = process.env.OPENROUTER_HEAR_MODEL || "google/gemini-3.1-flash-lite";
  const recipe = [
    `Dish: ${input.dish || "Unknown"}`,
    `Current step: ${input.step || "Unknown"}`,
    input.heat ? `Heat: ${input.heat}` : "",
    input.doneness ? `Done when: ${input.doneness}` : "",
    `Ingredients: ${(input.ingredients || []).slice(0, 24).join("; ") || "none"}`,
    `Steps: ${(input.steps || []).slice(0, 12).join(" | ") || "none"}`,
    input.justSaid ? `The app just said this, ignore it if you only hear an echo: ${input.justSaid}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    signal: AbortSignal.timeout(14_000),
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({
      model,
      temperature: 0,
      max_tokens: 180,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `You are the ears of a kitchen app. The cook speaks Indian English, Hindi, or a mix.
Listen to this short clip and return one JSON object:
{"transcript":"what they said","action":"next|back|repeat|stop|timer|pause|prep|cook|answer|ignore","say":"short spoken reply or empty"}

Actions:
- next: next step, aage, agla, done, ho gaya, next karo
- back: previous step, peeche, wapas
- repeat: read this step again, dobara, phir se bolo
- stop: stop talking and pause timers. stop, ruko, bas, chup, band karo
- timer: start the step timer
- pause: pause the timer only
- prep: they want the Prep Check screen, the ingredient list, or to see what to gather. go to prep, prep check, show ingredients, samaan dikhao
- cook: they want to return to Cook Mode and keep cooking
- answer: a question about this recipe. say is one or two spoken sentences using only the recipe below. If the video did not cover it, say: I'm not sure. The video didn't cover that. Check the original recipe.
- ignore: silence, noise, coughs, or only the echo of what the app just said

${recipe}`,
            },
            {
              type: "input_audio",
              input_audio: { data: input.wavBase64, format: "wav" },
            },
          ],
        },
      ],
    }),
  });
  if (!response.ok) return { transcript: "", action: "ignore", say: "" };
  const body = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
    usage?: { cost?: number; prompt_tokens?: number; completion_tokens?: number };
  };
  if (body.usage) {
    console.log(
      `cost model=${model} prompt=${body.usage.prompt_tokens ?? 0} completion=${body.usage.completion_tokens ?? 0} usd=${(body.usage.cost ?? 0).toFixed(6)} video=hear`,
    );
  }
  return readHeard(body.choices?.[0]?.message?.content ?? "");
}

function readHeard(text: string): Heard {
  const start = text.indexOf("{");
  if (start < 0) return { transcript: "", action: "ignore", say: "" };
  try {
    const value = JSON.parse(text.slice(start)) as { transcript?: string; action?: string; say?: string };
    const action = ACTIONS.has(value.action || "") ? (value.action as Heard["action"]) : "ignore";
    return {
      transcript: String(value.transcript || "").replace(/\s+/g, " ").trim().slice(0, 240),
      action,
      say: String(value.say || "").replace(/\s+/g, " ").trim().slice(0, 320),
    };
  } catch {
    return { transcript: "", action: "ignore", say: "" };
  }
}
