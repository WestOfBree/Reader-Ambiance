import assert from "node:assert/strict";
import { test } from "node:test";
import { formatPlayerTime, normalizePlayerSeconds } from "../lib/player-time.ts";

test("playback times display minutes and hours correctly", () => {
  assert.equal(formatPlayerTime(125.9), "2:05");
  assert.equal(formatPlayerTime(3661), "1:01:01");
});

test("unavailable or invalid player times do not produce invalid progress", () => {
  for (const value of [NaN, Infinity, -1, 0]) {
    assert.equal(normalizePlayerSeconds(value), 0);
    assert.equal(formatPlayerTime(value), "0:00");
  }
});
