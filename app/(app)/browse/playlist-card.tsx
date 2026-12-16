"use client";

import { useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPen, faPlay } from "@fortawesome/free-solid-svg-icons";
import { theme } from "@/lib/lib";
import { removePlaylist, updatePlaylist, type Playlist } from "@/lib/library";
import type { Track } from "@/lib/tracks";
import { useLibrary } from "../library-provider";
import EmojiField from "../emoji-field";
import { usePlayer } from "../player-provider";
import TrackRow from "./track-row";

type Props = { playlist: Playlist; tracks: Track[]; editable: boolean };

const PlaylistCard = ({ playlist, tracks, editable }: Props) => {
  const { playQueue } = usePlayer();
  const { update } = useLibrary();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(playlist.name);
  const [emoji, setEmoji] = useState(playlist.emoji);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !emoji) return;
    update((lib) => updatePlaylist(lib, playlist.id, name, emoji));
    setEditing(false);
  };

  const remove = () => {
    if (
      window.confirm(
        `Delete the "${playlist.name}" playlist? Its tracks stay in your library.`,
      )
    ) {
      update((lib) => removePlaylist(lib, playlist.id));
    }
  };

  return (
    <li className={theme.card}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-col">
          <div className="min-w-0 flex items-center gap-1">
            <span aria-hidden="true">{playlist.emoji}</span>
            <Link
              href={`/playlist/${playlist.id}`}
              aria-label={`${playlist.name} playlist details`}
              className="flex min-h-11 items-center gap-1 truncate font-medium transition hover:text-rose-600 hover:underline active:scale-[0.98]"
            >
              <span className="truncate">{playlist.name}</span>
            </Link>
          </div>
          <span className="flex flex-col">
            <p className={theme.muted}>
              {tracks.length > 0 ? `${tracks.length} tracks` : "No tracks yet"}
            </p>
          </span>
        </div>
        <div className="flex items-center gap-1">
          {editable && (
            <button
              type="button"
              aria-expanded={editing}
              aria-label={`Edit ${playlist.name} playlist`}
              onClick={() => setEditing((v) => !v)}
              className="flex size-11 cursor-pointer items-center justify-center rounded-full text-slate-600 transition hover:bg-rose-50 active:scale-90"
            >
              <FontAwesomeIcon icon={faPen} />
            </button>
          )}
          {tracks.length > 0 && (
            <button
              type="button"
              onClick={() => playQueue(tracks, 0, playlist.name)}
              aria-label={`Play all ${playlist.name} tracks`}
              className={theme.playButton}
            >
              <FontAwesomeIcon icon={faPlay} />
            </button>
          )}
        </div>
      </div>

      {editing && (
        <form onSubmit={save} className="mt-3 flex flex-col gap-3">
          <label htmlFor={`pn-${playlist.id}`} className="text-sm font-medium">
            Playlist name
          </label>
          <input
            id={`pn-${playlist.id}`}
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={40}
            required
            className={theme.input}
          />
          <EmojiField id={`pe-${playlist.id}`} value={emoji} onChange={setEmoji} />
          <div className="flex gap-2">
            <button type="submit" className={theme.button}>
              Save
            </button>
            <button
              type="button"
              onClick={remove}
              className={`${theme.buttonGhost} text-red-600`}
            >
              Delete playlist
            </button>
          </div>
        </form>
      )}

      {tracks.length > 0 && (
        <details className="mt-2">
          <summary className="min-h-11 cursor-pointer py-2 text-sm font-medium text-rose-600">
            Show tracks
          </summary>
          <ul className="flex flex-col">
            {tracks.map((t) => (
              <TrackRow
                key={t.id}
                track={t}
                queue={tracks}
                label={playlist.name}
                editable={editable}
              />
            ))}
          </ul>
        </details>
      )}
    </li>
  );
};

export default PlaylistCard;
