"use client";

import { useEffect, useState } from "react";
import type { Book } from "@/lib/open-library";

type Props = { book: Book; className?: string };
type Lookup = { key: string; coverId: number | null };

const BookCover = ({ book, className = "" }: Props) => {
  const [lookup, setLookup] = useState<Lookup | null>(null);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  useEffect(() => {
    if (book.coverId || !/^\/works\/OL\d+W$/.test(book.key)) return;
    const controller = new AbortController();
    fetch(`https://openlibrary.org${book.key}.json`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Open Library returned ${response.status}`);
        const data: unknown = await response.json();
        const covers = data && typeof data === "object" && "covers" in data ? data.covers : null;
        const coverId = Array.isArray(covers)
          ? covers.find((id): id is number => typeof id === "number" && Number.isSafeInteger(id) && id > 0) ?? null
          : null;
        setLookup({ key: book.key, coverId });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error("Could not load book cover:", error);
        setLookup({ key: book.key, coverId: null });
      });
    return () => controller.abort();
  }, [book.coverId, book.key]);

  const coverId = book.coverId ?? (lookup?.key === book.key ? lookup.coverId : null);
  const url = coverId ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg?default=false` : null;
  const loading = !book.coverId && lookup?.key !== book.key && /^\/works\/OL\d+W$/.test(book.key);

  return (
    <div className={`relative aspect-[2/3] overflow-hidden rounded-lg bg-rose-100 ${className}`}>
      {url && failedUrl !== url ? (
        // Covers are served directly by Open Library rather than Vercel Image Optimization.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt={`Cover of ${book.title}`}
          loading="lazy"
          onError={() => setFailedUrl(url)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div role="img" aria-label={`${loading ? "Loading cover" : "Cover unavailable"} for ${book.title}`} className="flex h-full items-center justify-center p-2 text-center text-xs text-slate-600">
          {loading ? "Loading cover…" : "Cover unavailable"}
        </div>
      )}
    </div>
  );
};

export default BookCover;
