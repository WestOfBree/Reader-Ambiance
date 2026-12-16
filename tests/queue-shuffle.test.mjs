import assert from "node:assert/strict";
import { test } from "node:test";
import { shufflePlaylist, shuffleTracks } from "../lib/queue-shuffle.ts";

const tracks = ["a", "b", "c"].map((id) => ({ id, title: id, tags: [] }));

test("replaying a playlist changes its order even when randomness repeats", () => {
  const random = Math.random;
  Math.random = () => 0;
  try {
    const first = shufflePlaylist(tracks, []);
    const second = shufflePlaylist(tracks, first);
    assert.notDeepEqual(second.map((track) => track.id), first.map((track) => track.id));
    assert.deepEqual(second.map((track) => track.id).sort(), ["a", "b", "c"]);
    assert.deepEqual(tracks.map((track) => track.id), ["a", "b", "c"]);
  } finally {
    Math.random = random;
  }
});

test("shuffling preserves a manually selected track and handles short playlists", () => {
  assert.equal(shuffleTracks(tracks, tracks[1])[0], tracks[1]);
  assert.deepEqual(shufflePlaylist([], []), []);
  assert.deepEqual(shufflePlaylist([tracks[0]], [tracks[0]]), [tracks[0]]);
});
