"use client";

import { useMemo, useState } from "react";
import { theme } from "@/lib/lib";
import { restoreDefaultPlaylists, trackHasTag, type Playlist } from "@/lib/library";
import { useLibrary } from "@/Components/library-provider";
import { LoadingCards } from "@/Components/loading-skeleton";
import LibraryTools from "@/Components/browse/library-tools";
import PlaylistCard from "@/Components/browse/playlist-card";
import TrackRow from "@/Components/browse/track-row";

const STATUS_NOTICE: Record<string, string> = {
  "signed-out": "Sign in again to save changes to your library.",
  error: "Couldn't save or load your library. Check your browser storage or connection, then refresh.",
};

const BrowseClient = () => {
  const { status, library, playlists, tracks, update } = useLibrary();
  const [selected, setSelected] = useState<string | null>(null);
  const [text, setText] = useState("");
  const editable = status === "ready";
  const loading = status === "loading";

  // Chips narrow by playlist; free text filters playlist names
  const results = useMemo(() => {
    const term = text.trim().toLowerCase();
    return playlists.filter(
      (p) => (!selected || p.id === selected) && (!term || p.name.toLowerCase().includes(term) || p.book?.title.toLowerCase().includes(term)),
    );
  }, [playlists, selected, text]);

  const byPlaylist = (p: Playlist) => tracks.filter((t) => trackHasTag(t, p.id));

  // Tracks whose playlists were all removed or deleted stay reachable here
  const unsorted = useMemo(
    () => tracks.filter((t) => !playlists.some((p) => trackHasTag(t, p.id))),
    [tracks, playlists],
  );

  return (
    <section aria-labelledby="browse-heading" className="flex flex-col gap-4">
      <h1 id="browse-heading" className={theme.heading}>
        How does this chapter feel?
      </h1>

      {!editable && !loading && (
        <p role="status" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
          {STATUS_NOTICE[status]}
        </p>
      )}

      <label htmlFor="search" className="sr-only">Search playlists</label>
      <input
        id="search"
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Search a mood…"
        className={theme.input}
      />

      {loading ? (
        <LoadingCards count={5} label="Loading your library…" />
      ) : (
        <>
      <div role="group" aria-label="Playlist filters" className="flex flex-wrap gap-2">
        {playlists.map((p) => {
          const active = selected === p.id;
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={active}
              onClick={() => setSelected(active ? null : p.id)}
              className={`min-h-11 cursor-pointer rounded-full px-4 text-sm transition active:scale-95 focus:outline-none focus:ring-2 focus:ring-rose-300 ${
                active ? "bg-accent text-accent-fg" : "bg-surface text-slate-700 ring-1 ring-rose-200 hover:bg-rose-50"
              }`}
            >
              <span aria-hidden="true">{p.emoji} </span>
              {p.name}
            </button>
          );
        })}
      </div>

      <ul className="flex flex-col gap-3">
        {results.length === 0 && <li className={theme.muted}>No playlists match that search.</li>}
        {results.map((p) => (
          <PlaylistCard key={p.id} playlist={p} tracks={byPlaylist(p)} editable={editable} />
        ))}
      </ul>

      {!selected && !text && unsorted.length > 0 && (
        <div className={theme.card}>
          <p className="font-medium">🗂️ Not in any playlist</p>
          <ul className="mt-1 flex flex-col">
            {unsorted.map((t) => (
              <TrackRow key={t.id} track={t} queue={unsorted} label="Unsorted" editable={editable} />
            ))}
          </ul>
        </div>
      )}

      {library.deleted.length > 0 && (
        <button
          type="button"
          disabled={!editable}
          onClick={() => update(restoreDefaultPlaylists)}
          className={theme.buttonGhost}
        >
          Restore {library.deleted.length} deleted default {library.deleted.length === 1 ? "playlist" : "playlists"}
        </button>
      )}
        </>
      )}

      <LibraryTools disabled={!editable} />
    </section>
  );
};

export default BrowseClient;
