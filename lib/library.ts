import type { Track } from "./tracks";
import { DEFAULT_TRACKS } from "./tracks";
import { EMOTIONS } from "./lib";
import type { Book } from "./open-library";
import { addBook } from "./book-library";

export type Playlist = { id: string; name: string; emoji: string; custom?: boolean; book?: Book };

// One Firestore document per user (users/{uid}); everything here is account-specific
export type Library = {
  playlists: Record<string, { name: string; emoji: string; custom?: boolean; book?: Book }>; // custom playlists + renamed defaults
  deleted: string[]; // hidden default playlist ids
  tracks: Track[]; // tracks the user added
  tagOverrides: Record<string, string[]>; // retagged default tracks, by video id
  favorites: string[]; // favorited video ids
  books: Book[]; // books saved independently of playlists
};

export const EMPTY_LIBRARY: Library = { playlists: {}, deleted: [], tracks: [], tagOverrides: {}, favorites: [], books: [] };

export const PLAYLIST_EMOJIS = ["🎵", "🌧️", "🔥", "🌸", "🌊", "🏰", "🚀", "🕯️", "🌲", "✨", "🌃", "🐉", "☕"];

export const getPlaylists = (lib: Library): Playlist[] => {
  const defaults = EMOTIONS.filter((e) => !lib.deleted.includes(e.id)).map((e) => ({
    id: e.id,
    name: lib.playlists[e.id]?.name ?? e.label,
    emoji: lib.playlists[e.id]?.emoji ?? e.emoji,
  }));
  // Firestore returns map keys sorted; custom ids start with a timestamp so this is creation order
  const custom = Object.entries(lib.playlists)
    .filter(([, p]) => p.custom)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([id, p]) => {
      const saved = p.book && (lib.books ?? []).find((item) => item.key === p.book?.key);
      const book = p.book && { ...p.book, ...saved };
      return { id, name: p.name, emoji: p.emoji, custom: true, ...(book ? { book } : {}) };
    });
  return [...defaults, ...custom];
};

export const getTracks = (lib: Library): Track[] => [
  ...lib.tracks.map((t) => ({ ...t, custom: true })),
  ...DEFAULT_TRACKS.map((t) => ({ ...t, tags: lib.tagOverrides[t.id] ?? t.tags })),
];

export const trackHasTag = (track: Track, playlistId: string): boolean => track.tags.includes(playlistId);

const isCustomTrack = (lib: Library, id: string) => lib.tracks.some((t) => t.id === id);

export const addPlaylist = (lib: Library, name: string, emoji: string, book?: Book): Library => ({
  ...lib,
  playlists: {
    ...lib.playlists,
    [`u_${Date.now().toString(36)}`]: { name: name.trim(), emoji, custom: true, ...(book ? { book } : {}) },
  },
});

export const updatePlaylist = (lib: Library, id: string, name: string, emoji: string): Library => ({
  ...lib,
  playlists: { ...lib.playlists, [id]: { ...lib.playlists[id], name: name.trim(), emoji } },
});

export const removePlaylist = (lib: Library, id: string): Library => {
  if (lib.playlists[id]?.custom) {
    const book = lib.playlists[id].book;
    const saved = book && (lib.books ?? []).find((item) => item.key === book.key);
    const withBook = book ? addBook(lib, { ...book, ...saved }) : lib;
    const rest = Object.fromEntries(Object.entries(withBook.playlists).filter(([key]) => key !== id));
    return { ...withBook, playlists: rest };
  }
  return { ...lib, deleted: [...lib.deleted, id] };
};

export const restoreDefaultPlaylists = (lib: Library): Library => ({ ...lib, deleted: [] });

export const setTrackTags = (lib: Library, trackId: string, tags: string[]): Library =>
  isCustomTrack(lib, trackId)
    ? { ...lib, tracks: lib.tracks.map((t) => (t.id === trackId ? { ...t, tags } : t)) }
    : { ...lib, tagOverrides: { ...lib.tagOverrides, [trackId]: tags } };

// Adding a video that already exists just adds the new tags to it
export const addTrack = (lib: Library, id: string, title: string, tags: string[]): Library => {
  const existing = getTracks(lib).find((t) => t.id === id);
  if (existing) return setTrackTags(lib, id, [...new Set([...existing.tags, ...tags])]);
  return { ...lib, tracks: [...lib.tracks, { id, title, tags }] };
};

export const removeCustomTrack = (lib: Library, id: string): Library => ({
  ...lib,
  tracks: lib.tracks.filter((t) => t.id !== id),
  favorites: lib.favorites.filter((f) => f !== id),
});

// Creates a playlist and files every imported video under it (plus any extra playlists chosen)
export const importPlaylist = (
  lib: Library,
  name: string,
  emoji: string,
  items: { id: string; title: string }[],
  extraTags: string[] = [],
): Library => {
  const id = `u_${Date.now().toString(36)}`;
  const withPlaylist: Library = {
    ...lib,
    playlists: { ...lib.playlists, [id]: { name: name.trim(), emoji, custom: true } },
  };
  return items.reduce((acc, t) => addTrack(acc, t.id, t.title, [id, ...extraTags]), withPlaylist);
};

export const toggleFavorite = (lib: Library, id: string): Library => ({
  ...lib,
  favorites: lib.favorites.includes(id) ? lib.favorites.filter((f) => f !== id) : [...lib.favorites, id],
});

export type FavoriteGroup = { playlist: Playlist | null; tracks: Track[] };

// Favorites grouped by playlist tag; a track with several tags appears in each group
export const getFavoriteGroups = (lib: Library): FavoriteGroup[] => {
  const favorites = getTracks(lib).filter((t) => lib.favorites.includes(t.id));
  const groups: FavoriteGroup[] = getPlaylists(lib)
    .map((playlist) => ({ playlist, tracks: favorites.filter((t) => trackHasTag(t, playlist.id)) }))
    .filter((g) => g.tracks.length > 0);
  const untagged = favorites.filter((t) => !groups.some((g) => g.tracks.includes(t)));
  return untagged.length ? [...groups, { playlist: null, tracks: untagged }] : groups;
};
