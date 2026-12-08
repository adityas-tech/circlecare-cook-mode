import assert from "node:assert/strict";
import { isThin, tooLongToTranscribe } from "./transcribe.ts";

assert.equal(isThin({ description: "salt", captionText: "" }), true);
assert.equal(isThin({ description: "", captionText: "word ".repeat(90) }), false);
assert.equal(tooLongToTranscribe(13 * 60), true);
assert.equal(tooLongToTranscribe(8 * 60), false);
assert.equal(tooLongToTranscribe(null), false);
console.log("transcribe guards ok");
