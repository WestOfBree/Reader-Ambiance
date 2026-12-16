"use client";

import { useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBookOpen, faPen, faPlay } from "@fortawesome/free-solid-svg-icons";
import { theme } from "@/lib/lib";
import { removePlaylist, updatePlaylist, type Playlist } from "@/lib/library";
import type { Track } from "@/lib/tracks";
import { useLibrary } from "@/Components/library-provider";
import BookCover from "@/Components/book-cover";
import EmojiField from "@/Components/emoji-field";
import { usePlayer } from "@/Components/player-provider";
import TrackRow from "@/Components/browse/track-row";

type Props = { playlist: Playlist; tracks: Track[]; editable: boolean };

const PlaylistCard = ({ playlist, tracks, editable }: Props) => {
  const { playQueue } = usePlayer();
  const { update } = useLibrary();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(playlist.name);
  const [emoji, setEmoji] = useState(playlist.emoji);
  const trackCount = tracks.length ? `${tracks.length} track${tracks.length === 1 ? "" : "s"}` : "No tracks yet";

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

  const controls = (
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
          onClick={() => playQueue(tracks, 0, playlist.name, true)}
          aria-label={`Play all ${playlist.name} tracks`}
          className={theme.playButton}
        >
          <FontAwesomeIcon icon={faPlay} />
        </button>
      )}
    </div>
  );

  return (
    <li className={playlist.book ? theme.bookCard : theme.card}>
      {playlist.book ? (
        <div className="relative flex items-start gap-3 sm:gap-4">
          <div className="shrink-0 rounded-xl bg-surface/70 p-1 shadow-md ring-1 ring-rose-200">
            <BookCover book={playlist.book} className="w-20 sm:w-24" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="mb-1 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-rose-700">
              <FontAwesomeIcon icon={faBookOpen} aria-hidden="true" />
              Book playlist
            </p>
            <Link
              href={`/playlist/${playlist.id}`}
              aria-label={`${playlist.book.title} playlist details`}
              className="flex min-h-11 items-center break-words font-serif text-xl font-semibold leading-tight text-slate-900 transition hover:text-rose-600 hover:underline active:scale-[0.98]"
            >
              {playlist.book.title}
            </Link>
            <p className={theme.muted}>
              {playlist.book.authors.length > 0 ? playlist.book.authors.join(", ") : "Unknown author"}
            </p>
            {playlist.name !== playlist.book.title && (
              <p className={theme.muted}>Playlist tag: {playlist.name}</p>
            )}
            <div className="mt-2 flex flex-wrap items-center justify-between gap-x-2">
              <span className="rounded-full bg-surface/70 px-3 py-1 text-xs font-medium text-slate-700 ring-1 ring-rose-200">
                {trackCount}
              </span>
              {controls}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-col">
            <div className="flex min-w-0 items-center gap-1">
              <span aria-hidden="true">{playlist.emoji}</span>
              <Link
                href={`/playlist/${playlist.id}`}
                aria-label={`${playlist.name} playlist details`}
                className="flex min-h-11 min-w-0 items-center gap-1 font-medium transition hover:text-rose-600 hover:underline active:scale-[0.98]"
              >
                <span className="break-words">{playlist.name}</span>
              </Link>
            </div>
            <p className={theme.muted}>
              {trackCount}
            </p>
          </div>
          {controls}
        </div>
      )}

      {editing && (
        <form onSubmit={save} className="mt-3 flex flex-col gap-3">
          <label htmlFor={`pn-${playlist.id}`} className="text-sm font-medium">
            {playlist.book ? "Playlist tag name" : "Playlist name"}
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
