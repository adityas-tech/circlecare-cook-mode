# Cook Mode

Cooking from a video fails before the stove is even on. You don't know the ingredients, the quantities vanish, and once your hands are wet you cannot scrub a timeline. The app is two screens. Prep is a checklist, with guesses marked as guesses. Cook is one step, large type, and a timer that keeps running when you move on.

## Decisions

Captions and the post caption come first. They are free and, on the videos that have them, better than a transcript. Audio is only for a short video with almost no text. Six frames are a last look, once, and never on a subtitled YouTube video. A 7-minute pasta video cost $0.00085. A 10-second Short that had to be heard cost about $0.00034.

The model does not get to invent a precise quantity. `1/2 tsp` stays `1/2`. `A handful` stays unspecified. `4-6` is estimated, and the original phrase is shown. A soak is listed only if the video said so. A later spec asked to send the whole video to a multimodal model. That would spend dollars and time out on the live host. The kitchen problems in that spec — an overnight soak, whose burner you have, how to tell it is done, a blocked reel — are fields on the same cheap text call. A pasted chickpea caption came back with the overnight soak, medium flame as 1000W, and "oil separates," for $0.0003. A recipe with no steps is rejected and retried, not displayed. A video that is not a recipe is refused. The same URL is free for 14 days, so a retry on the call does not spend again. New work stops at a $2 daily cap.

No accounts. Progress lives in the browser. The screen stays awake in cook mode if the browser allows it.

## Left out

Accounts, nutrition, a shopping list, voice control, an embedded player, and a step graph. Servings scale only when the video stated a count, and only for measured ingredients. A pinch does not scale.

## What goes wrong

A private or missing reel says so. A livestream or a playlist is rejected before any call. A video over 12 minutes with no captions is not transcribed. A silent video with no on-screen recipe is refused rather than invented. Instagram cannot jump to a timestamp. YouTube can. If the model returns junk JSON, we retry once and then fail the job. The key never reaches the browser.

## Cost

Pinned model: `google/gemini-2.5-flash-lite`. A captioned recipe is under a tenth of a cent. Listening adds a fraction of a cent on a Short. A frame glance was $0.00016. The expensive failure mode was a verbose model that wrote ingredients and no steps. That is why the validator rejects an empty method, and why the prompt asks for one line of JSON.

## Another week

Voice "next" that does not require a clean hand. A more reliable Instagram session when a reel is login-walled. Frames only on the steps already marked as shown-not-said, instead of six frames up front. A cook history that is not stuck in one browser.
