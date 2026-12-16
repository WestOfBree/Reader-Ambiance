"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHeart as faHeartOutline } from "@fortawesome/free-regular-svg-icons";
import { faArrowUpRightFromSquare, faHeart, faPause, faPlay } from "@fortawesome/free-solid-svg-icons";
import { theme } from "@/lib/lib";
import { toggleFavorite } from "@/lib/library";
import { useLibrary } from "@/Components/library-provider";
import { Skeleton } from "@/Components/loading-skeleton";
import { usePlayer } from "@/Components/player-provider";

type Details = { title: string; author: string | null; authorUrl: string | null; thumbnail: string | null };
type Fetched = { id: string; details: Details | null; error: string | null };

type Props = { id: string };

const TrackDetails = ({ id }: Props) => {
  const { status, library, playlists, tracks, update } = useLibrary();
  const { playQueue, current, isPlaying, toggle } = usePlayer();
  const [fetched, setFetched] = useState<Fetched | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/oembed?id=${id}`)
      .then(async (res) => {
        const body = await res.json();
        if (!res.ok) throw new Error(body.error ?? "Couldn't load details");
        if (!cancelled) setFetched({ id, details: body, error: null });
      })
      .catch((e: Error) => !cancelled && setFetched({ id, details: null, error: e.message }));
    return () => {
      cancelled = true;
    };
  }, [id]);

  const track = tracks.find((t) => t.id === id);
  const result = fetched?.id === id ? fetched : null;
  const details = result?.details ?? null;
  const title = track?.title ?? details?.title ?? "Track details";
  const tagged = playlists.filter((p) => track?.tags.includes(p.id));
  const isFavorite = library.favorites.includes(id);
  const isCurrent = current?.id === id;
  const youtubeUrl = `https://www.youtube.com/watch?v=${id}`;

  const play = () => {
    if (isCurrent) toggle();
    else playQueue([track ?? { id, title, tags: [] }], 0, "Track details");
  };

  return (
    <article aria-labelledby="track-h" className="flex flex-col gap-3">
      <Link href="/browse" className="min-h-11 self-start py-2 text-sm font-medium text-rose-600 hover:underline">
        ← Back to browse
      </Link>

      {details?.thumbnail && (
        // YouTube thumbnails are remote; a plain img avoids configuring next/image domains
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={details.thumbnail}
          alt={`Thumbnail for ${title}`}
          loading="lazy"
          className="aspect-video w-full rounded-2xl object-cover"
        />
      )}

      <h1 id="track-h" className={theme.heading}>{title}</h1>

      {!result && (
        <div role="status" aria-busy="true" className="flex flex-col gap-2">
          <span className="sr-only">Loading details from YouTube…</span>
          <Skeleton className="aspect-video w-full rounded-2xl" />
        </div>
      )}
      {result?.error && (
        <p role="alert" className={`${theme.card} ${theme.muted}`}>{result.error}</p>
      )}

      <dl className={`${theme.card} flex flex-col gap-3 text-sm`}>
        {details?.author && (
          <div>
            <dt className={theme.muted}>Channel</dt>
            <dd>
              {details.authorUrl ? (
                <a
                  href={details.authorUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-rose-600 hover:underline"
                >
                  {details.author} (opens YouTube)
                </a>
              ) : (
                details.author
              )}
            </dd>
          </div>
        )}
        <div>
          <dt className={theme.muted}>Source</dt>
          <dd>{track ? (track.custom ? "Added by you" : "Default library") : "Not in your library"}</dd>
        </div>
        <div>
          <dt className={theme.muted}>Playlists</dt>
          <dd>
            {tagged.length > 0
              ? tagged.map((p) => `${p.emoji} ${p.name}`).join(", ")
              : "Not in any playlist"}
          </dd>
        </div>
        <div>
          <dt className={theme.muted}>Video ID</dt>
          <dd className="break-all">{id}</dd>
        </div>
      </dl>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={play}
          aria-label={isCurrent && isPlaying ? "Pause" : "Play"}
          className={theme.playButton}
        >
          <FontAwesomeIcon icon={isCurrent && isPlaying ? faPause : faPlay} />
        </button>
        {status === "ready" && (
          <button
            type="button"
            aria-pressed={isFavorite}
            onClick={() => update((lib) => toggleFavorite(lib, id))}
            className={`${theme.buttonGhost} inline-flex items-center gap-2`}
          >
            <FontAwesomeIcon icon={isFavorite ? faHeart : faHeartOutline} className={isFavorite ? "text-rose-500" : ""} />
            {isFavorite ? "Favorited" : "Add to favorites"}
          </button>
        )}
        <a
          href={youtubeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`${theme.buttonGhost} inline-flex items-center gap-2`}
        >
          <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
          Watch on YouTube (opens in a new tab)
        </a>
      </div>
    </article>
  );
};

export default TrackDetails;
