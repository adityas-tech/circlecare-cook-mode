# Cook Mode — Product requirements

Circle Health assignment. A home cook pastes a YouTube or Instagram recipe video and gets something they can actually cook from: a checklist before the stove goes on, then one step at a time.

## Problem

Cooking from a video fails in a fixed order.

1. You start before you know the ingredients. The missing item shows up halfway through.
2. Quantities are said once, said vaguely, or only shown.
3. Your hands are wet, so you cannot pause, scrub, or keep your place.
4. "About 8 minutes" is not a timer, and the video keeps going while the pan does not.
5. Intros, music, sponsorships, and jump cuts bury the actual steps.
6. The phone sleeps.

The job: when I have a link I want to cook tonight, get me through mise en place, then one step at a time, at my pace, with guesses labeled as guesses.

## User

Primary: a home cook, phone propped on the counter, one dish, tonight. Not a chef. Will not rewatch.

Secondary: someone at a laptop on the evaluation call, pasting a link we have never seen. Desktop is a centered column with the same large type, not a stretched phone mock.

No accounts. The cook is anonymous. Refresh must not lose their place.

## Principles

- The cook is the user, not the model. If we are unsure, we say so.
- Never invent a precise quantity. Unknown stays unknown, or becomes an estimate with the original phrase kept.
- Cheapest source that is good enough. Captions and the post caption before audio. Audio before frames. Frames only when text is thin.
- An honest failure beats a fake recipe.
- One primary action per screen. Thumb zone. Type large enough to read from a pan. Screen stays awake in cook mode.
- Do not show work we did not do. If we never transcribed, do not imply we did.

## Decisions

| Decision | Why |
|---|---|
| Two phases: Prep, then Cook | The expensive failure is starting without the ingredients |
| Timers survive the step | A simmer keeps going while you chop |
| Measured ingredients scale; estimates and "to taste" do not | Scaling a pinch is a lie |
| English UI; other spoken languages still attempted | Chrome is not the product |
| No passcode on the live app | A forgotten gate blocks the call. Abuse is a spend cap and a rate limit |
| Cache by video id for 14 days | Retries on the call must be free |
| Media deleted after processing | We need text, not a video library |
| Model id is an env var | Swap the cheap model without a rewrite |

## Success

A person who has not watched the video can list the ingredients, cook the steps, and point at every place the app guessed.

On the call, an unseen YouTube link returns a recipe or a clear refusal. An unseen Reel does the same, including "Instagram blocked this" when that is the truth.

Also required by the brief: a live URL, unsquashed history, at least five real videos including hard ones, a one-page write-up, a build log, and this project's session log.

## Non-goals

Accounts, a saved library beyond this browser, nutrition, a shopping list, comments, ratings, an embedded player as the main UI, voice control, a step dependency graph, multi-language chrome, user-uploaded video files, livestreams, playlists as a batch, and watching the whole video with a vision model.

## Experience

### Home

Paste a link. Nothing else competing with that.

Accept `youtube.com/watch`, `youtu.be`, `youtube.com/shorts`, `instagram.com/reel`, `/reels`, `/p`, and `/tv`.

Reject livestreams, playlists with no video id, any other host, and empty input. We are not an open fetcher.

One line under the field says what you get: an ingredient checklist, then one step at a time. No sample gallery. No "AI-powered".

If this browser has cooked before, show those dishes. Opening one does not call the model.

### Working

Real stages only, skipped stages omitted:

1. Checking the link
2. Reading the title and description
3. Reading captions
4. Transcribing audio
5. Looking at a few frames
6. Writing the recipe

No fake percentage. Cancel returns home and does not leave a partial card that looks finished.

### Prep

The "do I even have the stuff" screen.

- Dish name, source, author, rough time
- One line on how it was read: "YouTube captions and description", "Reel caption", "Audio", "A few frames plus a thin caption"
- Servings stepper, defaulting to what the video implied. If nothing was implied, the stepper hides
- Ingredients as a checklist, grouped measured, estimated, to taste, unspecified
- Each altered row shows the original phrase ("a splash" → `1 tbsp, estimated`)
- Assumptions in their own list
- A banner only for medium or low confidence
- Sticky **Start cooking**, disabled only when there are no steps

Scaling recomputes measured quantities into cooking fractions (½, ¼, ¾). Estimated and to-taste rows do not change.

### Cook

- Step n of N. Instruction large. Ingredients for this step only
- Full list available as a sheet without exiting cook mode
- If the step has an explicit duration, **Start 12:00**. The timer moves to a persistent strip and keeps running on the next step. Pause, resume, dismiss. Cap 3. A fourth asks which one to drop
- At zero: an in-page banner and a short sound. Do not demand notification permission
- Previous and Next are the bottom controls, full width
- **Show me** opens the source at the timestamp when we have one. YouTube uses `&t=`. Instagram gets the link and "Instagram can't jump to this moment."
- Exit returns to Prep with checks and step index intact
- Wake lock on enter. If the browser refuses, one line: the screen may sleep. No repeat nag
- Last step ends on a plain done state. Revisit any step. No celebration

Progress (step index, checks, servings) lives in `localStorage` keyed by video id. Timers are in-memory only. A refresh may drop a running timer. Losing the step is not acceptable.

### Not a recipe

One sentence why. No cook button. No invented steps.

### Errors

Calm and specific. No raw provider errors.

- "That doesn't look like a YouTube or Instagram link."
- "This video has no captions. Transcribing the audio."
- "Instagram blocked the audio. I only have the caption, so quantities may be missing."
- "This video is too long to transcribe, and it has no captions."
- "This doesn't look like a recipe. Nothing to cook."
- "Couldn't read that link. It may be private, region-locked, or removed."

## Recipe contract

Invalid JSON is retried once, then the job fails. The client never parses prose.

- Source: platform, url, video id, title, author, duration, thumbnail
- Dish name and a one-line summary
- Servings, only if stated or strongly implied
- Ingredients: name, quantity, unit, preparation, kind (`measured`, `estimated`, `to_taste`, `unspecified`), the original phrase, and which steps use them
- Steps in cook order, not edit order
- A step may have a timer only from an explicit duration, a source timestamp, a parallel note, and a visual-uncertainty flag
- Assumptions, separate from steps
- `notARecipe` plus a reason
- How it was read, model id, estimated cost, cache hit, confidence

Prompt rules:

- Do not add ingredients that were not said, written, or clearly shown
- Do not turn "some garlic" into "4 cloves" unless the kind is `estimated` and the original phrase is kept
- Drop greetings, subscribe pitches, and sponsorships
- Keep technique that changes the outcome
- Do not invent timers from the video's length
- If it is not a recipe, return empty steps and say why
- If several recipes are in one video, use the one they cooked and name the others. Do not merge them

## Pipeline

Allowlisted hosts only.

1. Canonicalize to platform + video id. A cache hit returns immediately.
2. YouTube: title, description, captions. No video download on this path.
3. Instagram: post caption and title first.
4. If useful text is under about 80 words, extract audio and transcribe. Cloudflare Workers AI Whisper first. OpenRouter only if that fails.
5. If text is still thin, up to 6 low-resolution frames, one vision call. This is for text-on-screen Reels. It does not run on a normal subtitled YouTube video.
6. One cheap text model writes the recipe JSON.
7. Delete temp audio and frames in a `finally` block.
8. Store the recipe. Log tokens and estimated dollars.

Caps:

- Daily spend ceiling defaults to $2, then refuse new uncached jobs
- Do not transcribe past 12 minutes
- One vision call, six frames, only on the thin-text path
- Uncached jobs limited per IP and globally per day
- The same video twice is a cache hit

The key is server-side only. It is not committed and not bundled.

## Failure behavior

| Situation | Required behavior |
|---|---|
| Not a recipe | Refuse. No steps |
| Vague or visual-only amount | Keep the step. Kind is `estimated` or `unspecified`. Original phrase kept |
| Sponsor or ramble | Stripped |
| Several dishes | One primary, others named, not merged |
| No captions | Say so, then transcribe if short enough |
| Private, removed, region-locked | Honest error. No recipe |
| Instagram login wall | Try the caption. If that is all we have, show it as low confidence. If we have nothing, stop |
| Music-only Reel | One frame pass, then low confidence, or refuse if still empty |
| Over 12 minutes and no captions | Stop. Do not transcribe it |
| Model returns junk JSON | Retry once. Then fail the job |
| Spend cap hit | Refuse new videos. Cache still served |

A half-heard but real recipe is shown, flagged, and cookable. An empty one is refused.

## Scope

Must ship: URL gate, YouTube captions path, structuring, Prep, Cook, persistent timers, wake lock, local progress, cache, spend cap, Instagram attempt with an honest failure, conditional transcription, conditional frames, not-a-recipe, five-video test record, write-up, build log, live URL.

Cut first if time slips: frame vision, servings-fraction prettiness, timer sound, recent cooks on the home screen. Not cut: labeled uncertainty, cook mode, YouTube path, honest Instagram failure, cache, spend cap.

## Test bar

Automated, small: URL parser, schema validation, servings scale, estimates do not scale, timers only from explicit durations.

Manual, at least five, each with link, why it is hard, path taken, cost, and a verdict of usable, usable with gaps, or failed:

- YouTube with description and captions
- YouTube spoken-only, with a sponsor intro
- A Short
- Reel with a real caption
- Reel that is mostly on-screen text
- One non-recipe, which must refuse
