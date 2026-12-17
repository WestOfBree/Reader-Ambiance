"use client";

import { useMemo } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHeart, faPlay } from "@fortawesome/free-solid-svg-icons";
import { theme } from "@/lib/lib";
import { getFavoriteGroups } from "@/lib/library";
import { useLibrary } from "@/Components/library-provider";
import { LoadingCards } from "@/Components/loading-skeleton";
import { usePlayer } from "@/Components/player-provider";
import TrackRow from "@/Components/browse/track-row";

const FavoritesPage = () => {
  const { status, library } = useLibrary();
  const { playQueue } = usePlayer();
  const groups = useMemo(() => getFavoriteGroups(library), [library]);
  const editable = status === "ready";

  return (
    <section aria-labelledby="fav-h" className="flex flex-col gap-3">
      <h1 id="fav-h" className={theme.heading}>Favorites</h1>

      {status === "loading" && <LoadingCards count={3} label="Loading your favorites…" />}
      {status === "signed-out" && (
        <p role="status" className={`${theme.card} ${theme.muted}`}>Sign in again to see your favorites.</p>
      )}
      {status === "error" && (
        <p role="status" className={`${theme.card} ${theme.muted}`}>
          Couldn&apos;t save or load your library. Check your browser storage or connection, then refresh.
        </p>
      )}
      {status === "ready" && groups.length === 0 && (
        <p className={`${theme.card} ${theme.muted}`}>
          Tap the <FontAwesomeIcon icon={faHeart} className="text-rose-500" /> <span className="sr-only">heart </span>next to a track in Browse to save it here, grouped by mood.
        </p>
      )}

      <ul className="flex flex-col gap-3">
        {groups.map(({ playlist, tracks }) => {
          const label = playlist ? playlist.name : "Untagged";
          return (
            <li key={playlist?.id ?? "untagged"} className={theme.card}>
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-medium">
                    <span aria-hidden="true">{playlist?.emoji ?? "🎵"} </span>
                    {playlist ? (
                      <Link href={`/playlist/${playlist.id}`} className="hover:underline">
                        {label}
                      </Link>
                    ) : (
                      label
                    )}
                  </p>
                  <p className={theme.muted}>{tracks.length} favorite{tracks.length === 1 ? "" : "s"}</p>
                </div>
                <button
                  type="button"
                  onClick={() => playQueue(tracks, 0, `${label} favorites`, true)}
                  aria-label={`Play ${label} favorites`}
                  className={theme.playButton}
                >
                  <FontAwesomeIcon icon={faPlay} />
                </button>
              </div>
              <ul className="mt-2 flex flex-col">
                {tracks.map((t) => (
                  <TrackRow key={t.id} track={t} queue={tracks} label={`${label} favorites`} editable={editable} />
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default FavoritesPage;
