# Build log

Tools: OpenCode, pnpm, Vite, React, Hono, Node's built-in SQLite, yt-dlp, ffmpeg, OpenRouter. No separate transcription vendor. Cloudflare Whisper is wired and used first if an account token is set. It was not set here, so transcription fell through to the same cheap model, which accepts audio.

Time: one working day, 8 December 2026. The spec was written before the app. Commits follow that order on purpose.

The model saved time by turning a messy caption into a cookable step list in one call. It also led me astray. The first structuring model spent 3,800 tokens listing ingredients and returned no steps, and it read `1/2 tsp` as `1 tsp`. A cook who trusted that would double the salt. The fix was not a smarter prompt alone. A recipe with no steps is invalid, a fraction in the original phrase wins over the model's number, and a cheaper model asked for minified JSON came back at under a tenth of a cent. That is the moment worth keeping.

The API key is only in `.env`, which is not in the repo. This chat is the session log for the project.
