import type { Library } from "./library";

type GuestStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export const guestLibraryKey = (uid: string) => `reader-ambiance:guest:${uid}`;

export const parseGuestLibrary = (saved: string | null): Library | null => {
  if (saved === null) return null;
  const data: unknown = JSON.parse(saved);
  if (
    !data || typeof data !== "object" ||
    !("playlists" in data) || !data.playlists || typeof data.playlists !== "object" || Array.isArray(data.playlists) ||
    !("tagOverrides" in data) || !data.tagOverrides || typeof data.tagOverrides !== "object" || Array.isArray(data.tagOverrides) ||
    !("deleted" in data) || !Array.isArray(data.deleted) ||
    !("tracks" in data) || !Array.isArray(data.tracks) ||
    !("favorites" in data) || !Array.isArray(data.favorites) ||
    !("books" in data) || !Array.isArray(data.books)
  ) throw new Error("Invalid guest library.");
  return data as Library;
};

export const readGuestLibrary = (storage: GuestStorage, uid: string): Library | null =>
  parseGuestLibrary(storage.getItem(guestLibraryKey(uid)));

export const writeGuestLibrary = (storage: GuestStorage, uid: string, library: Library): void =>
  storage.setItem(guestLibraryKey(uid), JSON.stringify(library));

export const clearGuestLibrary = (storage: GuestStorage, uid: string): void =>
  storage.removeItem(guestLibraryKey(uid));
