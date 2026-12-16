import assert from "node:assert/strict";
import { test } from "node:test";
import { addBook, getBooks, removeBook } from "../lib/book-library.ts";

const book = { key: "/works/OL1W", title: "A book", authors: ["An author"] };
const empty = { playlists: {}, deleted: [], tracks: [], tagOverrides: {}, favorites: [], books: [] };

test("books can be saved without creating a playlist or duplicates", () => {
  const saved = addBook(empty, book);
  const updated = addBook(saved, { ...book, coverId: 123 });
  assert.deepEqual(updated.playlists, {});
  assert.deepEqual(getBooks(updated), [{ ...book, coverId: 123 }]);
  assert.deepEqual(empty.books, []);
});

test("older book playlists appear on the shelf without duplicating saved books", () => {
  const legacy = { ...empty, books: undefined, playlists: { old: { name: "Old", emoji: "📖", custom: true, book } } };
  assert.deepEqual(getBooks(legacy), [book]);
  assert.deepEqual(getBooks(addBook(legacy, { ...book, coverId: 42 })), [{ ...book, coverId: 42 }]);
});

test("removing a saved book removes all connected playlists but keeps tracks and other books", () => {
  const other = { key: "/works/OL2W", title: "Another book", authors: [] };
  const track = { id: "track", title: "A track", tags: ["first", "other"] };
  const library = {
    ...empty,
    books: [book, other],
    playlists: {
      first: { name: "First", emoji: "📖", custom: true, book },
      second: { name: "Second", emoji: "📖", custom: true, book },
      other: { name: "Other", emoji: "📖", custom: true, book: other },
    },
    tracks: [track],
    favorites: ["track"],
  };
  const result = removeBook(library, book.key);
  assert.deepEqual(getBooks(result), [other]);
  assert.deepEqual(Object.keys(result.playlists), ["other"]);
  assert.deepEqual(result.tracks, [track]);
  assert.deepEqual(result.favorites, ["track"]);
  assert.equal(library.books.length, 2);
});

test("removing a legacy book deletes its playlist even without a saved books list", () => {
  const legacy = { ...empty, books: undefined, playlists: { old: { name: "Old", emoji: "📖", custom: true, book } } };
  const result = removeBook(legacy, book.key);
  assert.deepEqual(getBooks(result), []);
  assert.deepEqual(result.playlists, {});
});

test("removing an unlinked book leaves other playlists untouched", () => {
  const library = { ...empty, books: [book], playlists: { other: { name: "Other", emoji: "🎵", custom: true } } };
  const result = removeBook(library, book.key);
  assert.deepEqual(result.books, []);
  assert.deepEqual(result.playlists, library.playlists);
});
