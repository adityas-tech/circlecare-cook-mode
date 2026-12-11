# Build log

Tools: OpenCode, pnpm, Vite, React, Hono, Node's built-in SQLite, yt-dlp, ffmpeg, OpenRouter. No separate transcription vendor. Cloudflare Whisper is wired and used first if an account token is set. It was not set here, so transcription fell through to the same cheap model, which accepts audio.

## 8 December 2026

The spec was written before the app. Commits follow that order on purpose. One working day for the first shippable path: URL gate, YouTube captions, structuring, Prep, Cook, cache, spend cap, Instagram with an honest failure, conditional audio, conditional frames.

The model saved time by turning a messy caption into a cookable step list in one call. It also led me astray. The first structuring model spent 3,800 tokens listing ingredients and returned no steps, and it read `1/2 tsp` as `1 tsp`. A cook who trusted that would double the salt. The fix was not a smarter prompt alone. A recipe with no steps is invalid, a fraction in the original phrase wins over the model's number, and a cheaper model asked for minified JSON came back at under a tenth of a cent.

The API key is only in `.env`, which is not in the repo.

## 10–11 December 2026

The kitchen screen replaced the first UI. History was not squashed. Each later fix is its own commit.

A Butter Chicken link (`8V6Krk8DDuc`) came back cut off mid-JSON and the paste failed with "Response was not JSON." The token budget was too small for a pretty-printed recipe. The reply is now allowed to finish, and a cut-off object is closed before it is rejected. That link then structured for about $0.0035.

The 4-second "target look" was a drawing. It is now a clip from the source video. Caption time was the wrong clock: an onion step showed tomatoes being peeled. Clips are kept only when a frame shows that step's food in the pan. Some steps still have no clear shot, and the app says so instead of playing the wrong moment.

Chrome on this Mac queued speech and never started it, because the default voice is Ava (Premium). The app now speaks with Rishi, an Indian English voice, and nudges the engine so the line starts. Changing step was leaving the old line in the queue. A step change now cuts that line and starts the next one.

Listening through Chrome's speech API missed an Indian accent, so a short clip is sent to the model, which returns the words and the action. Stop cuts the voice and the timer. "Prep check" and "show ingredients" open the ingredient screen. "Cook mode" comes back. This is better than the browser ear and still not sharp enough on every phrase.

Heat is no longer a picker. The step shows the heat the video named.

## Not done in this log

The live Fly app is an earlier build. This December 11 interface has not been deployed. The brief still asks for a live URL of the thing being reviewed.
