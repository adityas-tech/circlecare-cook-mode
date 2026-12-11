# Test set

Verdicts are usable, usable with gaps, or failed. Failed includes a correct refusal. Costs are OpenRouter's reported `usage.cost` for that run, not a guess. Cached repeats are $0 and are not listed again.

## 1. YouTube, captions and a written ingredient list

https://www.youtube.com/watch?v=VKizSq2_ZNs

Classic Tomato Spaghetti, Kanak's Kitchen, about 7 minutes. The description has the ingredient list, including `1/2 tsp` and `4-6 tomatoes`. Captions ramble.

Path: YouTube captions and description. No audio, no frames.

Cost: $0.00085.

Verdict: usable.

It kept `1/2 tsp` salt and black pepper. `4-6 tomatoes` is estimated, with the original phrase shown. Spaghetti and chili with no stated amount stay unspecified. Servings were never stated, so the scaler stays hidden. Steps are in cook order and include the timers the video actually gave.

## 2. YouTube Short, almost no caption

https://www.youtube.com/shorts/-TaqL0sukqQ

Crispy deep fried egg on toast, 10 seconds.

Path: audio, then the cheap model. Captions were too thin to cook from.

Cost: about $0.00034. Transcription $0.00011, structuring $0.00023.

Verdict: usable with gaps.

It got the egg, the bread, oil for deep frying, and avocado. Oil and avocado have no amount, and that is labeled. Two steps. Enough to not be lost. Not enough to trust every quantity. That is the right confidence for a 10-second Short.

## 3. Instagram reel, recipe in the caption

https://www.instagram.com/reel/DcBcvrNpotz/

Creamy garlic pasta, aadrikacooks. No public recipe API. The caption is the recipe.

Path: reel caption. Audio was not downloaded, because the caption was already enough.

Cost: $0.00045.

Verdict: usable.

`1/4 cup` cream and `1/2 cup` pasta water stayed fractions. `3-4 cloves` is estimated. `A handful of spaghetti` is unspecified, not a invented gram weight. Six steps a person can follow.

## 4. Not a recipe

https://www.youtube.com/watch?v=jNQXAC9IVRw

Me at the zoo, 19 seconds.

Path: captions.

Cost: $0.00011.

Verdict: failed, correctly.

"This video is not a recipe; it is a short clip of an elephant at the zoo." No steps, no cook button.

## 5. Titled like a recipe, nothing to read or hear

https://www.youtube.com/watch?v=dDmNEMYyrxU

Quick egg fry, 86 seconds. The title promises a recipe. The audio is almost empty. Six frames did not show a readable ingredient card.

Path: audio, then frames.

Cost: about $0.00045 on the run that reached both passes. Transcription $0.00029, frames $0.00016.

Verdict: failed, correctly.

"Couldn't hear or see a recipe in that video." It did not invent an egg fry from the title. An earlier run spent $0.00083 on a transcript and stopped before frames. That bug is fixed. A silent video now gets the glance.

## 6. Pasted caption, with a soak

No video. Caption: soak chickpeas overnight, pressure-cook 4 whistles, tadka until the oil separates, simmer 10 minutes.

Path: pasted caption. This is the fallback when Instagram blocks the reel.

Cost: $0.0003.

Verdict: usable.

Overnight soak is in "Before today," not buried in step 3. Medium flame is also 1000W for induction. "Oil separates" is the doneness line. The 10-minute simmer is a real timer.

## 7. Reel that does not exist

https://www.instagram.com/reel/thisisnotreal1/

Cost: $0. No model call.

Verdict: failed, correctly.

"Instagram blocked this reel. It may be private."

## Coverage against the brief

Present: YouTube with captions and a written list, a Short, a reel with a real caption, a non-recipe, a titled recipe with nothing to read or hear, a pasted caption, a reel that does not exist.

Not run, and still required by the test bar:

- YouTube that is spoken only, with a sponsor intro.
- A reel whose recipe is mostly on-screen text.

## 8. Butter Chicken, long captioned YouTube

https://www.youtube.com/watch?v=8V6Krk8DDuc

About 14 minutes. Used while fixing a paste failure, not as a clean first-pass test.

Path: YouTube captions. The first replies were cut off mid-JSON and the job failed. After the token limit and JSON repair, structuring succeeded. Reported cost on the successful structuring call: $0.0035. Matching clips to frames added further small calls on `google/gemini-3.1-flash-lite`. Those are not rolled into one number here.

Verdict: usable with gaps.

The recipe came back. The onion step's clip, after visual matching, showed onions in the pot rather than a tomato being peeled. Not every step has a confirmed shot.
