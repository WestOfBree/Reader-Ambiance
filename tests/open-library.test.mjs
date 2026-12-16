import assert from "node:assert/strict";
import { test } from "node:test";
import { parseBookResults } from "../lib/open-library.ts";

test("book search keeps work identifiers, authors and publication years", () => {
  const books = parseBookResults({
    docs: [
      { key: "/works/OL1W", title: " A Book ", author_name: ["An Author"], first_publish_year: 2001, cover_i: 123 },
      { key: "/works/OL2W", title: "No author", cover_i: -1 },
      { key: "/authors/OL3A", title: "Not a work" },
      { key: "/works/OL4W", title: "" },
    ],
  });
  assert.deepEqual(books, [
    { key: "/works/OL1W", title: "A Book", authors: ["An Author"], firstPublishYear: 2001, coverId: 123 },
    { key: "/works/OL2W", title: "No author", authors: [] },
  ]);
});

test("book search rejects unexpected responses instead of claiming no results", () => {
  assert.throws(() => parseBookResults({ error: "unavailable" }), /unexpected response/);
});
