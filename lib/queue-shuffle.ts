import type { Track } from "./tracks";

// Keep a selected track first when enabling shuffle during playback.
export const shuffleTracks = (tracks: Track[], first: Track): Track[] => {
  const rest = [...tracks];
  rest.splice(rest.indexOf(first), 1);
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  return [first, ...rest];
};

export const shufflePlaylist = (tracks: Track[], previous: Track[]): Track[] => {
  if (tracks.length < 2) return [...tracks];
  const shuffled = shuffleTracks(tracks, tracks[Math.floor(Math.random() * tracks.length)]);
  if (shuffled.length === previous.length && shuffled.every((track, i) => track.id === previous[i].id)) {
    [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
  }
  return shuffled;
};
