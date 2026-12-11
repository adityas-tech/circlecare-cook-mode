# Cook Mode

A home cook pastes a YouTube or Instagram link and gets a checklist, then one step at a time, with the screen awake and the hands free. The failure we are solving is starting the stove before the ingredients are known, then losing the place once the hands are wet.

## Decisions

Captions and the post caption come first. They are free and, when they exist, better than a transcript. Audio is only for a short video with almost no text. Six frames are a last look, once, and never on a subtitled YouTube video. A 7-minute pasta video cost $0.00085. A 10-second Short that had to be heard cost about $0.00034.

The model does not invent a precise quantity. `1/2 tsp` stays `1/2`. A range is estimated, and the original phrase is kept. A soak is listed only if the video said so. Sending the whole video to a vision model would spend dollars and time out. The kitchen problems in the later spec — overnight soak, heat, doneness, a blocked reel — are fields on the same cheap text call. A recipe with no steps is rejected and retried. A video that is not a recipe is refused. The same URL is free for 14 days. New work stops at a $2 daily cap. The key never reaches the browser.

No accounts. The cook is anonymous.

After the first build, the interface became a phone-first cook screen. Each step is read aloud. Heat is whatever the video named, not a picker. A four-second loop is cut from the moment that step's food is in the pan, not from the second the cook happens to say the words. Voice can move between Prep Check and Cook Mode, and can ask a question. If the video did not cover it, the app says so and points back at the original recipe.

## Left out

Accounts, nutrition, a shopping list, and a step graph. Servings scale only when a count was stated, and only for measured ingredients. Instagram still cannot jump to a timestamp. Refresh in the current phone UI does not yet restore the step. That persistence exists in the earlier client and was not carried into the kitchen screen.

## What goes wrong

A private or missing reel says so. A livestream or a playlist is rejected before any call. A video over 12 minutes with no captions is not transcribed. A silent video with no on-screen recipe is refused rather than invented. Chrome on this Mac will not speak a premium voice, so the app uses an Indian English voice and nudges the speech engine. Listening is a short clip sent to the model, not Chrome's ear. It still misses some phrases. A long recipe used to come back cut off mid-JSON. That is repaired, then retried.

## Cost

Pinned structuring model: `google/gemini-2.5-flash-lite`. A captioned recipe is under a cent. Hearing a question or matching a clip uses `google/gemini-3.1-flash-lite` and is still a fraction of a cent per call. The expensive failure was a verbose reply that never closed. That is why the validator rejects an empty method, and why a cut-off JSON object is closed before it is thrown away.

## Another week

A live host of this build, not the earlier one. Refresh that keeps the step. A spoken-only YouTube video with a sponsor intro, and a reel that is only on-screen text, both still missing from the test set. Listening that does not need a pause at the end of the sentence.
