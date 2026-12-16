"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { Track } from "@/lib/tracks";

type YTPlayer = {
  loadVideoById: (id: string) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  setVolume: (v: number) => void;
  destroy: () => void;
};

type YTNamespace = {
  Player: new (el: HTMLElement, opts: unknown) => YTPlayer;
  PlayerState: { PLAYING: number; ENDED: number };
};

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

type PlayerContextValue = {
  queue: Track[];
  index: number;
  label: string;
  current: Track | null;
  isPlaying: boolean;
  isLoading: boolean;
  volume: number;
  shuffle: boolean;
  // `shuffleOverride: true` shuffles the queue and starts on a random track
  playQueue: (tracks: Track[], startIndex?: number, label?: string, shuffleOverride?: boolean) => void;
  toggle: () => void;
  next: () => void;
  previous: () => void;
  setVolume: (v: number) => void;
  setShuffle: (on: boolean) => void;
};

const PlayerContext = createContext<PlayerContextValue | null>(null);

export const usePlayer = (): PlayerContextValue => {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer must be used inside PlayerProvider");
  return ctx;
};

// Fisher-Yates shuffle that keeps `first` at the front
const shuffleTracks = (tracks: Track[], first: Track): Track[] => {
  const rest = tracks.filter((t) => t !== first);
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  return [first, ...rest];
};

const loadYouTubeApi = (): Promise<YTNamespace> =>
  new Promise((resolve) => {
    if (window.YT?.Player) return resolve(window.YT);
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve(window.YT as YTNamespace);
    };
    if (!document.getElementById("yt-iframe-api")) {
      const script = document.createElement("script");
      script.id = "yt-iframe-api";
      script.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(script);
    }
  });

export const PlayerProvider = ({ children }: { children: React.ReactNode }) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const readyRef = useRef(false);
  const pendingRef = useRef<string | null>(null);
  const queueRef = useRef<Track[]>([]);
  const indexRef = useRef(0);
  const errorsRef = useRef(0);
  const volumeRef = useRef(70);
  const originalRef = useRef<Track[]>([]);
  const shuffleRef = useRef(false);

  const [queue, setQueue] = useState<Track[]>([]);
  const [index, setIndex] = useState(0);
  const [label, setLabel] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [volume, setVolumeState] = useState(70);
  const [shuffle, setShuffleState] = useState(false);

  // Loads the track at `i`, wrapping around the queue
  const loadAt = useCallback((i: number) => {
    const q = queueRef.current;
    if (q.length === 0) return;
    const n = ((i % q.length) + q.length) % q.length;
    indexRef.current = n;
    setIndex(n);
    setIsLoading(true);
    if (playerRef.current && readyRef.current) playerRef.current.loadVideoById(q[n].id);
    else pendingRef.current = q[n].id;
  }, []);

  useEffect(() => {
    let cancelled = false;
    // YouTube replaces its target element, so give it a throwaway child
    const target = document.createElement("div");
    hostRef.current?.appendChild(target);

    loadYouTubeApi().then((YT) => {
      if (cancelled) return;
      playerRef.current = new YT.Player(target, {
        height: "200",
        width: "200",
        playerVars: { playsinline: 1, controls: 0, origin: window.location.origin },
        events: {
          onReady: () => {
            if (cancelled) return;
            readyRef.current = true;
            playerRef.current?.setVolume(volumeRef.current);
            if (pendingRef.current) {
              playerRef.current?.loadVideoById(pendingRef.current);
              pendingRef.current = null;
            }
          },
          onStateChange: (e: { data: number }) => {
            const playing = e.data === YT.PlayerState.PLAYING;
            setIsPlaying(playing);
            // 3 = buffering; playing, paused (2), cued (5) or ended mean the track has loaded
            if (e.data === 3) setIsLoading(true);
            else if (playing || e.data === 2 || e.data === 5 || e.data === YT.PlayerState.ENDED) setIsLoading(false);
            if (playing) errorsRef.current = 0;
            if (e.data === YT.PlayerState.ENDED) loadAt(indexRef.current + 1);
          },
          // Skip tracks that can't be embedded; stop if every track fails
          onError: () => {
            errorsRef.current += 1;
            if (errorsRef.current < queueRef.current.length) loadAt(indexRef.current + 1);
            else setIsLoading(false);
          },
        },
      });
    });

    return () => {
      cancelled = true;
      readyRef.current = false;
      playerRef.current?.destroy();
      playerRef.current = null;
    };
  }, [loadAt]);

  const playQueue = useCallback(
    (tracks: Track[], startIndex = 0, nextLabel = "", shuffleOverride?: boolean) => {
      if (tracks.length === 0) return;
      if (shuffleOverride !== undefined) {
        shuffleRef.current = shuffleOverride;
        setShuffleState(shuffleOverride);
      }
      originalRef.current = tracks;
      let ordered = tracks;
      let start = startIndex;
      if (shuffleRef.current) {
        const first = shuffleOverride ? tracks[Math.floor(Math.random() * tracks.length)] : tracks[startIndex];
        ordered = shuffleTracks(tracks, first);
        start = 0;
      }
      queueRef.current = ordered;
      errorsRef.current = 0;
      setQueue(ordered);
      setLabel(nextLabel);
      loadAt(start);
    },
    [loadAt],
  );

  // Reorders the queue around the playing track without interrupting it
  const setShuffle = useCallback((on: boolean) => {
    shuffleRef.current = on;
    setShuffleState(on);
    const current = queueRef.current[indexRef.current];
    if (!current) return;
    const ordered = on ? shuffleTracks(queueRef.current, current) : originalRef.current;
    const nextIndex = Math.max(0, ordered.indexOf(current));
    queueRef.current = ordered;
    indexRef.current = nextIndex;
    setQueue(ordered);
    setIndex(nextIndex);
  }, []);

  const toggle = useCallback(() => {
    if (isPlaying) playerRef.current?.pauseVideo();
    else playerRef.current?.playVideo();
  }, [isPlaying]);

  const next = useCallback(() => loadAt(indexRef.current + 1), [loadAt]);
  const previous = useCallback(() => loadAt(indexRef.current - 1), [loadAt]);

  const setVolume = useCallback((v: number) => {
    volumeRef.current = v;
    setVolumeState(v);
    playerRef.current?.setVolume(v);
  }, []);

  const value = useMemo(
    () => ({
      queue,
      index,
      label,
      current: queue[index] ?? null,
      isPlaying,
      isLoading,
      volume,
      shuffle,
      playQueue,
      toggle,
      next,
      previous,
      setVolume,
      setShuffle,
    }),
    [queue, index, label, isPlaying, isLoading, volume, shuffle, playQueue, toggle, next, previous, setVolume, setShuffle],
  );

  return (
    <PlayerContext.Provider value={value}>
      {children}
      {/* Audio only: kept mounted but invisible so playback survives navigation */}
      <div ref={hostRef} aria-hidden="true" className="pointer-events-none fixed bottom-0 right-0 opacity-0" />
    </PlayerContext.Provider>
  );
};
