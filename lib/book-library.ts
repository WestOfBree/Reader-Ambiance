import type { Library } from "./library";
import type { Book } from "./open-library";

export const getBooks = (library: Library): Book[] => {
  const books = new Map<string, Book>();
  for (const playlist of Object.values(library.playlists)) {
    if (playlist.book) books.set(playlist.book.key, playlist.book);
  }
  for (const book of library.books ?? []) books.set(book.key, { ...books.get(book.key), ...book });
  return [...books.values()];
};

export const addBook = (library: Library, book: Book): Library => ({
  ...library,
  books: [...(library.books ?? []).filter((saved) => saved.key !== book.key), book],
});

export const removeBook = (library: Library, key: string): Library => ({
  ...library,
  books: (library.books ?? []).filter((book) => book.key !== key),
  playlists: Object.fromEntries(
    Object.entries(library.playlists).filter(([, playlist]) => playlist.book?.key !== key),
  ),
});
