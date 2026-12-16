"use client";

import { theme } from "@/lib/lib";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBackwardStep,
  faForwardStep,
  faPause,
  faPlay,
  faShuffle,
  faVolumeHigh,
} from "@fortawesome/free-solid-svg-icons";
import { usePlayer } from "./player-provider";

const controlClass =
  "flex size-12 cursor-pointer items-center justify-center rounded-full text-xl text-slate-700 transition hover:bg-rose-50 active:scale-90 focus:outline-none focus:ring-2 focus:ring-rose-300 disabled:cursor-not-allowed disabled:opacity-40";

const MiniPlayer = () => {
  const { current, label, isPlaying, isLoading, volume, shuffle, toggle, next, previous, setVolume, setShuffle } = usePlayer();

  if (!current) return null;

  return (
    <section
      aria-label="Music player"
      className={`fixed inset-x-0 bottom-14 z-10 mx-auto max-w-xl border-t border-rose-100 bg-surface/95 px-4 py-2 backdrop-blur ${theme.muted}`}
    >
      <Link
        href={`/track/${current.id}`}
        aria-label={`Track details for ${current.title}`}
        className="block truncate font-medium text-slate-900 hover:underline"
        aria-live="polite"
      >
        {current.title}
      </Link>
      <p className="truncate text-xs">{label}</p>
      <div className="mt-1 flex items-center gap-1">
        <button type="button" aria-label="Previous track" onClick={previous} className={controlClass}>
          <FontAwesomeIcon icon={faBackwardStep} />
        </button>
        <button
          type="button"
          aria-label={isLoading ? "Loading track" : isPlaying ? "Pause" : "Play"}
          aria-busy={isLoading}
          onClick={toggle}
          className={`${theme.playButton} text-base`}
        >
          {isLoading ? (
            <span
              aria-hidden="true"
              className="size-4 animate-spin rounded-full border-2 border-current/30 border-t-current motion-reduce:animate-none"
            />
          ) : isPlaying ? (
            <FontAwesomeIcon icon={faPause} />
          ) : (
            <FontAwesomeIcon icon={faPlay} />
          )}
        </button>
        <button type="button" aria-label="Next track" onClick={next} className={controlClass}>
          <FontAwesomeIcon icon={faForwardStep} />
        </button>
        <button
          type="button"
          aria-label={shuffle ? "Turn shuffle off" : "Turn shuffle on"}
          aria-pressed={shuffle}
          onClick={() => setShuffle(!shuffle)}
          className={`${controlClass} text-base ${shuffle ? "bg-rose-100 text-rose-600" : ""}`}
        >
          <FontAwesomeIcon icon={faShuffle} />
        </button>
        <label className="ml-1 flex flex-1 items-center gap-2">
          <FontAwesomeIcon icon={faVolumeHigh} />
          <span className="sr-only">Volume</span>
          <input
            type="range"
            min={0}
            max={100}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="h-8 w-full cursor-pointer accent-rose-500"
          />
        </label>
      </div>
    </section>
  );
};

export default MiniPlayer;
