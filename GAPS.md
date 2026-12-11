# What the brief still does not have

Checked against the must-ship list in [PRD.md](PRD.md).

## Required, and present

- Unsquashed history on `main`: https://github.com/adityas-tech/circlecare-cook-mode
- YouTube captions path, structuring, Prep, Cook
- Instagram attempt that fails in words when the reel is blocked
- Conditional transcription, conditional frames, not-a-recipe refusal
- Cache for 14 days, daily spend cap
- Wake lock in cook mode
- One-page write-up: [WRITEUP.md](WRITEUP.md)
- Build log: [BUILDLOG.md](BUILDLOG.md)
- Session log: [SESSION.md](SESSION.md)
- Five real videos with a verdict, including a Short, a captioned reel, a non-recipe, and a silent video that was refused: [TESTSET.md](TESTSET.md)

## Required, and missing

- **Live URL of this build.** `https://circlecare-cook-mode.fly.dev/` is an earlier deploy. The phone UI, voice, heat line, and target-look clips are local only, at http://127.0.0.1:5173/. Do not send the Fly link as if it were this build.
- **YouTube, spoken only, with a sponsor intro.** Not in the test set.
- **Reel that is mostly on-screen text.** Not in the test set. Frames exist in the pipeline. They were not recorded against a reel whose recipe is only on screen.
- **Refresh keeps the step.** The first client stored progress in the browser. The current kitchen screen does not. A refresh returns to the start.

## Built, but not reliable enough to claim as done

- Voice. It can read a step, cut the old line when the step changes, open Prep Check, and answer from the recipe. It still misses phrases. Chrome must not be muted. The speaker may need one tap before the first line.
- Target-look clips. They are real video, matched to the food in the pan. Some steps have no clear shot. Those stay blank on purpose.
- Timers. A time the video named is used. If it named none, the step still shows a guide timer so the clock is not missing. That is a departure from "never invent a timer."

## Do not attach

- `.env`
- `data/` (cached video, clips, the sqlite file)
