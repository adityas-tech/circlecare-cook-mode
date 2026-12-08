import assert from "node:assert/strict";
import { parseVideoUrl } from "./url.ts";

const yt = parseVideoUrl("https://www.youtube.com/watch?v=VKizSq2_ZNs&t=12s");
assert.equal(yt.ok && yt.videoId, "VKizSq2_ZNs");
assert.equal(yt.ok && yt.url, "https://www.youtube.com/watch?v=VKizSq2_ZNs");

const short = parseVideoUrl("https://youtu.be/VKizSq2_ZNs");
assert.equal(short.ok && short.videoId, "VKizSq2_ZNs");

const shorts = parseVideoUrl("https://www.youtube.com/shorts/VKizSq2_ZNs");
assert.equal(shorts.ok && shorts.platform, "youtube");

const mobile = parseVideoUrl("m.youtube.com/watch?v=VKizSq2_ZNs");
assert.equal(mobile.ok && mobile.videoId, "VKizSq2_ZNs");

const live = parseVideoUrl("https://www.youtube.com/live/VKizSq2_ZNs");
assert.equal(live.ok, false);

const playlist = parseVideoUrl("https://www.youtube.com/playlist?list=PL123");
assert.equal(playlist.ok, false);

const reel = parseVideoUrl("https://www.instagram.com/reel/ABC123xyz/?igsh=1");
assert.equal(reel.ok && reel.platform, "instagram");
assert.equal(reel.ok && reel.videoId, "ABC123xyz");

const reels = parseVideoUrl("https://www.instagram.com/reels/ABC123xyz/");
assert.equal(reels.ok && reels.videoId, "ABC123xyz");

const junk = parseVideoUrl("https://example.com/watch?v=VKizSq2_ZNs");
assert.equal(junk.ok, false);

const empty = parseVideoUrl("   ");
assert.equal(empty.ok, false);

console.log("url tests ok");
