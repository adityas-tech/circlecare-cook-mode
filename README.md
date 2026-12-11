# Cook Mode

A YouTube or Instagram recipe video, turned into something you can cook from: an ingredient checklist, then one step at a time.

This is a Circle Health assignment. The product spec is in [PRD.md](PRD.md).

## Run locally

```bash
pnpm install
cp .env.example .env
pnpm dev
```

The app is at http://localhost:5173. The API is at http://localhost:8787.

Try a sample dish from the home screen to walk Prep and Cook without a video link. Refresh keeps your step.

The spec is [PRD.md](PRD.md). What was tested is [TESTSET.md](TESTSET.md). The one-page reasoning is [WRITEUP.md](WRITEUP.md). The build log is [BUILDLOG.md](BUILDLOG.md). The session log is [SESSION.md](SESSION.md). What the brief still does not have is [GAPS.md](GAPS.md). The mail to send is [MAIL.md](MAIL.md).

`OPENROUTER_API_KEY` is required once recipe structuring is wired. Do not commit `.env`.

Captionless videos need `yt-dlp` and `ffmpeg` on the PATH. The Docker image includes both.

## Deploy

The live app is one container. After `fly auth login`:

```bash
fly launch --copy-config --yes
fly secrets set OPENROUTER_API_KEY=... OPENROUTER_MODEL=google/gemini-2.5-flash-lite DAILY_SPEND_CAP_USD=2
fly deploy
```

Do not put the key in the repo.

`POST /api/source` with `{ "url": "..." }` returns a YouTube title, description, and captions. It does not call a model.

`POST /api/recipe` turns that text into a recipe. A captioned video costs well under a cent on the pinned model. The same video again is free for 14 days. A daily spend cap refuses new work before it can drain the key. A public Instagram reel is read from its caption first, then from audio if the caption is thin. If there is still almost no text, the app looks at six frames once. A talking YouTube video never takes that path. A private or blocked reel fails in words, not a fake recipe.
