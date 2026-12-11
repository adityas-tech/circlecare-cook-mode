# Mail to send

Copy the block below. Fill in the name in the To line. Do not attach `.env` or the `data/` folder.

The live URL is the one gap that will be noticed first. This mail says the reviewed build is the repo, running locally, and that the old Fly link is not this build. If you deploy this commit before sending, replace that paragraph with the new URL and delete the sentence about Fly.

---

To: [whoever sent the assignment]
Subject: Cook Mode assignment — Aditya Sonkar

Hello,

Here is my Cook Mode assignment.

Repo, history not squashed:
https://github.com/adityas-tech/circlecare-cook-mode

How to run it:
pnpm install
cp .env.example .env
# add OPENROUTER_API_KEY
pnpm dev

The app is at http://localhost:5173. Paste a YouTube or Instagram link, or open a sample dish. Prep Check is the ingredient list. Cook Mode is one step at a time. Voice can say next, back, repeat, stop, timer, "prep check", and "cook mode". If the video did not cover a question, it says so.

What to read, in this order:
- WRITEUP.md — one page
- TESTSET.md — the videos, the path, the cost, the verdict
- BUILDLOG.md
- SESSION.md
- GAPS.md — what is not done

I am not sending the Fly URL. https://circlecare-cook-mode.fly.dev/ is an earlier build. The phone screen, voice, and target-look clips are in the repo above and are not on that host. I would rather you run this commit than review the old deploy.

What is in the test set: a captioned YouTube recipe, a Short with almost no caption, an Instagram reel whose caption is the recipe, a video that is not a recipe, a silent video that was refused, a pasted caption with an overnight soak, and a reel that does not exist.

What is not in it: a spoken-only YouTube video with a sponsor intro, and a reel whose recipe is only on screen. Refresh does not yet keep the step in this screen. Listening is better than Chrome's speech API and still misses some phrases.

Happy to walk through a link you have not shown me.

Aditya Sonkar
https://github.com/adityas-tech

---
