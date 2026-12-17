import assert from "node:assert/strict";
import { test } from "node:test";
import { clearGuestLibrary, readGuestLibrary, writeGuestLibrary } from "../lib/guest-library.ts";
import { decodeSession, encodeSession } from "../lib/session-token.ts";

const storage = () => {
  const data = new Map();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => data.delete(key),
  };
};
const library = {
  playlists: {}, deleted: [], tracks: [], tagOverrides: {},
  favorites: ["track"], books: [{ key: "/works/OL1W", title: "Book", authors: [] }],
};

test("guest changes survive a reload but are isolated by session and cleared on logout", () => {
  const tab = storage();
  assert.equal(readGuestLibrary(tab, "first"), null);
  writeGuestLibrary(tab, "first", library);
  assert.deepEqual(readGuestLibrary(tab, "first"), library);
  assert.equal(readGuestLibrary(tab, "second"), null);
  assert.equal(readGuestLibrary(storage(), "first"), null);
  clearGuestLibrary(tab, "first");
  assert.equal(readGuestLibrary(tab, "first"), null);
});

test("guest storage errors and invalid data are reported instead of discarded", () => {
  const tab = storage();
  tab.setItem("reader-ambiance:guest:first", "{}");
  assert.throws(() => readGuestLibrary(tab, "first"), /Invalid guest library/);
  assert.throws(() => writeGuestLibrary({ ...tab, setItem: () => { throw new Error("storage blocked"); } }, "first", library), /storage blocked/);
});

test("signed sessions distinguish guests from account users", () => {
  const guest = { uid: "guest-id", name: "Guest", provider: "guest" };
  assert.deepEqual(decodeSession(encodeSession(guest)), guest);
  assert.equal(decodeSession(`${encodeSession(guest)}tampered`), null);
});
