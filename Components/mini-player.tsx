"use client";

import { theme } from "@/lib/lib";
import { formatPlayerTime } from "@/lib/player-time";
import Link from "next/link";
import { useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBackwardStep,
  faForwardStep,
  faPause,
  faPlay,
  faRepeat,
  faShuffle,
  faVolumeHigh,
} from "@fortawesome/free-solid-svg-icons";
import { usePlayer } from "@/Components/player-provider";

const controlClass =
  "flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-lg text-slate-700 transition hover:bg-rose-50 active:scale-90 focus:outline-none focus:ring-2 focus:ring-rose-300 disabled:cursor-not-allowed disabled:opacity-40";

const MiniPlayer = () => {
  const { current, queue, index, label, isPlaying, isLoading, elapsed, duration, volume, shuffle, repeatOne, toggle, next, previous, seek, setVolume, setShuffle, setRepeatOne } = usePlayer();
  const dragging = useRef(false);
  const [preview, setPreview] = useState<number | null>(null);

  if (!current) return null;
  const upNext = repeatOne ? current : queue[(index + 1) % queue.length];
  const position = duration > 0 ? Math.min(preview ?? elapsed, duration) : 0;
  const time = formatPlayerTime(duration > 0 ? position : elapsed);
  const total = duration > 0 ? formatPlayerTime(duration) : "--:--";

  return (
    <section
      aria-label="Music player"
      className={`fixed inset-x-0 bottom-14 z-10 mx-auto max-w-xl border-t border-rose-100 bg-surface/95 px-4 py-2 backdrop-blur ${theme.muted}`}
    >
      <div className="flex items-start justify-between gap-3">
        <Link
          href={`/track/${current.id}`}
          aria-label={`Track details for ${current.title}`}
          className="min-w-0 flex-1 truncate font-medium text-slate-900 hover:underline"
          aria-live="polite"
        >
          {current.title}
        </Link>
        {upNext && (
          <span className="min-w-0 max-w-[45%] truncate text-right text-xs" title={`Up next: ${upNext.title}`}>
            Up next: {upNext.title}
          </span>
        )}
      </div>
      <p className="truncate text-xs">{label}</p>
      <div className="mt-1 flex items-center gap-2 text-xs tabular-nums">
        <span aria-hidden="true">{time}</span>
        <input
          type="range"
          aria-label="Track progress"
          aria-valuetext={duration > 0 ? `${time} of ${total}` : "Track duration unavailable"}
          min={0}
          value={position}
          max={duration || 1}
          disabled={isLoading || duration <= 0}
          onPointerDown={(event) => {
            dragging.current = true;
            setPreview(position);
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerUp={(event) => {
            if (dragging.current) seek(Number(event.currentTarget.value));
            dragging.current = false;
            setPreview(null);
          }}
          onLostPointerCapture={() => {
            dragging.current = false;
            setPreview(null);
          }}
          onChange={(event) => {
            const value = Number(event.target.value);
            if (dragging.current) setPreview(value);
            else seek(value);
          }}
          className="h-8 min-w-0 w-full cursor-pointer accent-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 disabled:cursor-not-allowed disabled:opacity-50"
        />
        <span aria-hidden="true">{total}</span>
      </div>
      <div className="mt-1 flex items-center">
        <button type="button" aria-label="Restart current track or play previous track" onClick={previous} className={controlClass}>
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
        <button
          type="button"
          aria-label="Repeat current track"
          aria-pressed={repeatOne}
          onClick={() => setRepeatOne(!repeatOne)}
          className={`${controlClass} text-base ${repeatOne ? "bg-rose-100 text-rose-600" : ""}`}
        >
          <span className="relative">
            <FontAwesomeIcon icon={faRepeat} />
            <span aria-hidden="true" className="absolute -right-1 -top-1 text-[10px] font-bold">1</span>
          </span>
        </button>
        <label className="ml-1 flex min-w-0 flex-1 items-center gap-1">
          <FontAwesomeIcon icon={faVolumeHigh} />
          <span className="sr-only">Volume</span>
          <input
            type="range"
            min={0}
            max={100}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="h-8 min-w-0 w-full cursor-pointer accent-rose-500"
          />
        </label>
      </div>
    </section>
  );
};

export default MiniPlayer;
