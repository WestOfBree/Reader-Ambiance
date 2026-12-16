"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { addBook, getBooks, removeBook } from "@/lib/book-library";
import { addPlaylist } from "@/lib/library";
import { theme } from "@/lib/lib";
import { parseBookResults, type Book } from "@/lib/open-library";
import BookCover from "@/Components/book-cover";
import { useLibrary } from "@/Components/library-provider";
import { LoadingCards } from "@/Components/loading-skeleton";

const LibraryPage = () => {
  const { status, library, playlists, update } = useLibrary();
  const [query, setQuery] = useState("");
  const [books, setBooks] = useState<Book[]>([]);
  const [searchState, setSearchState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  const [playlistMessage, setPlaylistMessage] = useState("");
  const savedBooks = getBooks(library);

  const search = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const term = query.trim();
    if (!term) {
      setSearchState("error");
      setMessage("Enter a book title or author to search.");
      return;
    }

    setSearchState("loading");
    setMessage("");
    setBooks([]);
    try {
      const params = new URLSearchParams({
        q: term,
        fields: "key,title,author_name,first_publish_year,cover_i",
        limit: "20",
      });
      const response = await fetch(`https://openlibrary.org/search.json?${params}`);
      if (!response.ok) throw new Error("Open Library search failed.");
      setBooks(parseBookResults(await response.json()));
      setSearchState("done");
    } catch (error) {
      console.error("Open Library search failed:", error);
      setSearchState("error");
      setMessage("Couldn't search Open Library. Please try again.");
    }
  };

  const saveBook = (book: Book) => {
    update((current) => addBook(current, book));
    setMessage(`Added ${book.title} to your library.`);
  };

  const createPlaylist = (book: Book) => {
    update((current) => {
      if (Object.values(current.playlists).some((playlist) => playlist.book?.key === book.key)) return current;
      return addPlaylist(addBook(current, book), book.title, "📖", book);
    });
    setPlaylistMessage(`Playlist created for ${book.title}. Add tracks from Browse.`);
  };

  const deleteBook = (book: Book) => {
    const linkedCount = Object.values(library.playlists).filter((playlist) => playlist.book?.key === book.key).length;
    const warning = linkedCount > 0
      ? ` This will also delete ${linkedCount === 1 ? "its connected playlist" : `all ${linkedCount} connected playlists`}. The tracks will stay in your library.`
      : "";
    if (!window.confirm(`Remove "${book.title}" from your library?${warning}`)) return;
    update((current) => removeBook(current, book.key));
    setPlaylistMessage(`Removed ${book.title} from your library.`);
  };

  return (
    <section aria-labelledby="library-heading" className="flex flex-col gap-4">
      <h1 id="library-heading" className={theme.heading}>Library</h1>
      <p className={theme.muted}>Save books to your shelf and create playlists for the stories you&apos;re reading.</p>

      {status === "signed-out" && <p role="status" className={theme.muted}>Sign in again to save playlists.</p>}
      {status === "error" && (
        <p role="alert" className={theme.muted}>Couldn&apos;t save or load your library. Check your connection and Firestore rules, then refresh.</p>
      )}

      <details className={theme.card}>
        <summary className="min-h-11 cursor-pointer py-2 font-serif text-xl font-semibold text-slate-900 transition hover:text-rose-600 active:scale-[0.99]">
          Find a book
        </summary>
        <form onSubmit={search} className="mt-3 flex flex-col gap-3">
          <label htmlFor="book-search" className="text-sm font-medium">Title or author</label>
          <input
            id="book-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            maxLength={200}
            required
            className={theme.input}
          />
          <button type="submit" disabled={searchState === "loading"} className={`${theme.button} disabled:cursor-not-allowed disabled:opacity-60`}>
            {searchState === "loading" ? "Searching…" : "Search Open Library"}
          </button>
        </form>
        <p className={`mt-3 ${theme.muted}`}>
          Book data from{" "}
          <a href="https://openlibrary.org" target="_blank" rel="noopener noreferrer" className={theme.link}>
            Open Library (opens in a new tab)
          </a>.
        </p>
        <p role="status" aria-live="polite" className={`mt-3 ${searchState === "error" ? "text-sm text-red-600" : theme.muted}`}>
          {message || (searchState === "done" && books.length === 0 ? "No books found. Try another search." : "")}
        </p>
        {books.length > 0 && (
          <ul aria-label="Book search results" className="flex flex-col">
            {books.map((book) => (
              <li key={book.key} className="flex items-center justify-between gap-2 border-t border-rose-100 py-3">
                <div className="min-w-0">
                  <p className="break-words font-medium">{book.title}</p>
                  <p className={theme.muted}>
                    {book.authors.length ? book.authors.join(", ") : "Unknown author"}
                    {book.firstPublishYear !== undefined && ` · ${book.firstPublishYear}`}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={status !== "ready" || savedBooks.some((saved) => saved.key === book.key)}
                  onClick={() => saveBook(book)}
                  aria-label={`Add ${book.title}${book.authors.length ? ` by ${book.authors.join(", ")}` : ""} to library`}
                  className={`${theme.buttonGhost} shrink-0 disabled:cursor-not-allowed disabled:opacity-60`}
                >
                  {savedBooks.some((saved) => saved.key === book.key) ? "In library" : "Add to library"}
                </button>
              </li>
            ))}
          </ul>
        )}
      </details>

      <h2 className="font-serif text-xl font-semibold text-slate-900">Your bookshelf</h2>
      <p role="status" aria-live="polite" className={theme.muted}>{playlistMessage}</p>
      {status === "loading" ? (
        <LoadingCards count={2} label="Loading your bookshelf…" />
      ) : savedBooks.length > 0 ? (
        <ul aria-label="Your books" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {savedBooks.map((book) => {
            const bookPlaylists = playlists.filter((playlist) => playlist.book?.key === book.key);
            return (
              <li key={book.key} className={`${theme.card} relative flex min-w-0 flex-col gap-2`}>
                <button
                  type="button"
                  aria-label={`Remove ${book.title} from library`}
                  disabled={status !== "ready"}
                  onClick={() => deleteBook(book)}
                  className="absolute -right-2 -top-2 z-10 flex size-11 cursor-pointer items-center justify-center rounded-full bg-surface text-slate-700 shadow-md ring-1 ring-rose-200 transition hover:bg-rose-100 active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
                </button>
                <BookCover book={book} className="w-full" />
                <h3 className="break-words font-serif font-semibold text-slate-900">{book.title}</h3>
                <p className={theme.muted}>{book.authors.length ? book.authors.join(", ") : "Unknown author"}</p>
                {bookPlaylists.length ? (
                  bookPlaylists.map((playlist) => (
                    <Link
                      key={playlist.id}
                      href={`/playlist/${playlist.id}`}
                      className={`${theme.buttonGhost} mt-auto text-center`}
                    >
                      {bookPlaylists.length > 1 ? `View ${playlist.name}` : "View playlist"}
                    </Link>
                  ))
                ) : (
                  <button
                    type="button"
                    disabled={status !== "ready"}
                    onClick={() => createPlaylist(book)}
                    aria-label={`Create playlist for ${book.title}`}
                    className={`${theme.buttonGhost} mt-auto disabled:cursor-not-allowed disabled:opacity-60`}
                  >
                    Create playlist
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      ) : status === "ready" ? (
        <p className={`${theme.card} ${theme.muted}`}>Find a book to add it to your shelf.</p>
      ) : null}
    </section>
  );
};

export default LibraryPage;
