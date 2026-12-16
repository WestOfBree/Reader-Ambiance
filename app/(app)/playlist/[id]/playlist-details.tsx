"use client";

import { useMemo } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlay, faShuffle } from "@fortawesome/free-solid-svg-icons";
import { theme } from "@/lib/lib";
import { trackHasTag } from "@/lib/library";
import { useLibrary } from "../../library-provider";
import { PageSkeleton } from "../../loading-skeleton";
import { usePlayer } from "../../player-provider";
import TrackRow from "../../browse/track-row";

type Props = { id: string };

const PlaylistDetails = ({ id }: Props) => {
  const { status, library, playlists, tracks } = useLibrary();
  const { playQueue } = usePlayer();
  const playlist = playlists.find((p) => p.id === id);
  const playlistTracks = useMemo(() => tracks.filter((t) => trackHasTag(t, id)), [tracks, id]);
  const favoriteCount = playlistTracks.filter((t) => library.favorites.includes(t.id)).length;
  const customCount = playlistTracks.filter((t) => t.custom).length;

  const back = (
    <Link href="/browse" className="min-h-11 self-start py-2 text-sm font-medium text-rose-600 hover:underline">
      ← Back to browse
    </Link>
  );

  if (status === "loading") {
    return <PageSkeleton label="Loading playlist…" />;
  }

  if (!playlist) {
    return (
      <section className="flex flex-col gap-3">
        {back}
        <h1 className={theme.heading}>Playlist not found</h1>
        <p role="status" className={`${theme.card} ${theme.muted}`}>
          {status === "ready"
            ? "This playlist doesn't exist in your account. It may have been deleted."
            : "Sign in again to see your playlists."}
        </p>
      </section>
    );
  }

  const editable = status === "ready";

  return (
    <article aria-labelledby="playlist-h" className="flex flex-col gap-3">
      {back}
      <h1 id="playlist-h" className={theme.heading}>
        <span aria-hidden="true">{playlist.emoji} </span>
        {playlist.name}
      </h1>

      <dl className={`${theme.card} grid grid-cols-3 gap-2 text-center text-sm`}>
        <div>
          <dt className={theme.muted}>Tracks</dt>
          <dd className="text-lg font-semibold">{playlistTracks.length}</dd>
        </div>
        <div>
          <dt className={theme.muted}>Favorites</dt>
          <dd className="text-lg font-semibold">{favoriteCount}</dd>
        </div>
        <div>
          <dt className={theme.muted}>Yours</dt>
          <dd className="text-lg font-semibold">{customCount}</dd>
        </div>
      </dl>
      <p className={theme.muted}>{playlist.custom ? "Custom playlist" : "Default playlist"}</p>

      {playlistTracks.length > 0 ? (
        <>
          <div className="flex gap-2 self-start">
            <button
              type="button"
              onClick={() => playQueue(playlistTracks, 0, playlist.name)}
              aria-label={`Play all ${playlist.name} tracks`}
              className={theme.playButton}
            >
              <FontAwesomeIcon icon={faPlay} />
            </button>
            <button
              type="button"
              onClick={() => playQueue(playlistTracks, 0, playlist.name, true)}
              aria-label={`Shuffle ${playlist.name} tracks`}
              className={`${theme.buttonGhost} inline-flex items-center gap-2`}
            >
              <FontAwesomeIcon icon={faShuffle} />
              Shuffle
            </button>
          </div>
          <ul className={`${theme.card} flex flex-col`} aria-label={`${playlist.name} tracks`}>
            {playlistTracks.map((t) => (
              <TrackRow key={t.id} track={t} queue={playlistTracks} label={playlist.name} editable={editable} />
            ))}
          </ul>
        </>
      ) : (
        <p className={`${theme.card} ${theme.muted}`}>No tracks yet. Tag tracks from Browse to add them here.</p>
      )}
    </article>
  );
};

export default PlaylistDetails;
