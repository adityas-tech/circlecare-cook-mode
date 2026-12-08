import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { withDownloadedAudio, ytDlpAvailable } from "./media.ts";

const available = await ytDlpAvailable();
assert.equal(available, true);

const before = (await readdir(tmpdir())).filter((name) => name.startsWith("cook-mode-"));
let size = 0;
await withDownloadedAudio("https://www.youtube.com/watch?v=jNQXAC9IVRw", async (file) => {
  size = statSync(file).size;
});
const after = (await readdir(tmpdir())).filter((name) => name.startsWith("cook-mode-"));
assert.ok(size > 1000, "audio file was empty");
assert.equal(after.length, before.length, "temp audio was not deleted");
console.log("media test ok", size);
