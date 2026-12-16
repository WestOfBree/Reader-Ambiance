"use client";

import { useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHeart as faHeartOutline } from "@fortawesome/free-regular-svg-icons";
import { faCircleInfo, faHeart, faStar, faTag } from "@fortawesome/free-solid-svg-icons";
import { removeCustomTrack, setTrackTags, toggleFavorite } from "@/lib/library";
import type { Track } from "@/lib/tracks";
import { useLibrary } from "@/Components/library-provider";
import { usePlayer } from "@/Components/player-provider";
import TagPicker from "@/Components/browse/tag-picker";

type Props = { track: Track; queue: Track[]; label: string; editable: boolean };

const TrackRow = ({ track, queue, label, editable }: Props) => {
  const { playQueue, current } = usePlayer();
  const { playlists, library, update } = useLibrary();
  const [editing, setEditing] = useState(false);
  const isCurrent = current?.id === track.id;
  const isFavorite = library.favorites.includes(track.id);

  return (
    <li className="border-t border-rose-100">
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => playQueue(queue, queue.indexOf(track), label)}
          aria-label={`Play ${track.title}`}
          className={`min-h-12 flex-1 cursor-pointer truncate py-2 text-left text-sm transition hover:text-rose-600 active:scale-[0.99] ${
            isCurrent ? "font-semibold text-rose-600" : ""
          }`}
        >
          {track.custom && <FontAwesomeIcon icon={faStar} className="mr-1.5 text-amber-500" />}
          {track.title}
        </button>
        {editable && (
          <Link
            href={`/track/${track.id}`}
            aria-label={`Details for ${track.title}`}
            className="flex size-11 items-center justify-center rounded-full text-slate-600 transition hover:bg-rose-50 active:scale-90"
          >
            <FontAwesomeIcon icon={faCircleInfo} />
          </Link>
        )}
        {editable && (
          <button
            type="button"
            aria-pressed={isFavorite}
            aria-label={isFavorite ? `Remove ${track.title} from favorites` : `Add ${track.title} to favorites`}
            onClick={() => update((lib) => toggleFavorite(lib, track.id))}
            className={`flex size-11 cursor-pointer items-center justify-center rounded-full transition hover:bg-rose-50 active:scale-90 ${
              isFavorite ? "text-rose-500" : "text-slate-600"
            }`}
          >
            <FontAwesomeIcon icon={isFavorite ? faHeart : faHeartOutline} />
          </button>
        )}
        {editable && (
          <button
            type="button"
            aria-expanded={editing}
            aria-label={`Edit playlists for ${track.title}`}
            onClick={() => setEditing((v) => !v)}
            className="flex size-11 cursor-pointer items-center justify-center rounded-full text-slate-600 transition hover:bg-rose-50 active:scale-90"
          >
            <FontAwesomeIcon icon={faTag} />
          </button>
        )}
      </div>

      {editing && (
        <div className="flex flex-col gap-3 pb-3">
          <TagPicker
            legend="Show in these playlists"
            idPrefix={`tags-${track.id}`}
            playlists={playlists}
            selected={track.tags}
            onChange={(tags) => update((lib) => setTrackTags(lib, track.id, tags))}
          />
          {track.custom && (
            <button
              type="button"
              onClick={() => update((lib) => removeCustomTrack(lib, track.id))}
              className="min-h-11 cursor-pointer self-start rounded-xl px-3 text-sm text-red-600 transition hover:bg-red-50 active:scale-95"
            >
              Delete this track
            </button>
          )}
        </div>
      )}
    </li>
  );
};

export default TrackRow;
