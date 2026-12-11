# Session log

This is the session log for the Circle Health Cook Mode assignment. The repo history is the record of what landed. This file is the reasoning that did not fit in a commit message.

## What the brief asked for

A live URL. History that is not squashed. At least five real videos, including hard ones. A one-page write-up. A build log. A session log.

## What was built first

Captions before audio, audio before frames, frames only when the text is thin. One cheap model writes the recipe. Quantities are not invented. A non-recipe is refused. Cache and a $2 daily cap sit in front of the key.

That path is in the early commits, from the product requirements through the first YouTube and Instagram extraction. The test set for that day is [TESTSET.md](TESTSET.md).

## What changed after the review notes

The interface had to be the phone cook screen, not the first paper layout. Voice had to read the step. Heat the video never named had to look unused, then later had to disappear as a choice and just be stated. The target-look clip had to be the real moment, not a colored circle.

Each of those is a separate commit on `main`. Nothing was squashed.

## Dead ends worth keeping

Sending the whole video to the model was rejected. It would miss the spend cap and the timeout on a live host. The same kitchen fields were added to the text call instead.

Chrome's speech API looked done and was not. On this Mac it picks Ava (Premium), sets `speaking` to true, and never fires `start`. The microphone then stays off, because the app waits for a line that never ends. The fix was a voice Chrome can play, and a pause-then-resume so the engine actually starts. That was verified in the user's Chrome, not assumed.

Caption timestamps do not match the picture. A sauté-the-onions step played a shot of tomatoes being peeled. Matching frames to the step, and refusing a frame that does not show that food in the pan, was the correction. It is not perfect. A step with no clear shot stays blank.

A long Butter Chicken reply was truncated and failed as "Response was not JSON." Raising the token limit and repairing a cut-off object fixed that link. It is still possible for a huge recipe to come back short. The cook sees a failure, not a half recipe presented as finished.

## What this session did not finish

The current phone UI is local. The Fly URL is the earlier build. Refresh does not restore the step in this UI. Two cases from the brief's test bar were never run: a spoken-only YouTube video with a sponsor intro, and a reel that is mostly on-screen text. Listening still needs a short pause at the end of a sentence, and some phrases are still missed.
