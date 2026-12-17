"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { getDb, getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase";
import { EMPTY_LIBRARY, getPlaylists, getTracks, type Library, type Playlist } from "@/lib/library";
import { guestLibraryKey, parseGuestLibrary, readGuestLibrary, writeGuestLibrary } from "@/lib/guest-library";
import type { Track } from "@/lib/tracks";

type Status = "loading" | "ready" | "signed-out" | "error";

type LibraryContextValue = {
  status: Status;
  library: Library;
  playlists: Playlist[];
  tracks: Track[];
  update: (change: (lib: Library) => Library) => void;
};

const LibraryContext = createContext<LibraryContextValue | null>(null);

export const useLibrary = (): LibraryContextValue => {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error("useLibrary must be used inside LibraryProvider");
  return ctx;
};

const storageError = Symbol("guest-storage-error");
const guestChangeEvent = "reader-ambiance:guest-change";

const subscribeGuest = (listener: () => void) => {
  window.addEventListener(guestChangeEvent, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(guestChangeEvent, listener);
    window.removeEventListener("storage", listener);
  };
};

const GuestLibraryProvider = ({ children, guestId }: { children: React.ReactNode; guestId: string }) => {
  const [writeError, setWriteError] = useState(false);
  const getSnapshot = useCallback(() => {
    try {
      return window.sessionStorage.getItem(guestLibraryKey(guestId));
    } catch (error) {
      console.error("Could not access guest library:", error);
      return storageError;
    }
  }, [guestId]);
  const snapshot = useSyncExternalStore(subscribeGuest, getSnapshot, () => null);
  const { library, status } = useMemo((): { library: Library; status: Status } => {
    if (snapshot === storageError || writeError) return { library: EMPTY_LIBRARY, status: "error" };
    try {
      return { library: parseGuestLibrary(snapshot) ?? EMPTY_LIBRARY, status: "ready" };
    } catch (error) {
      console.error("Could not load guest library:", error);
      return { library: EMPTY_LIBRARY, status: "error" };
    }
  }, [snapshot, writeError]);

  const update = useCallback((change: (lib: Library) => Library) => {
    if (status !== "ready") return;
    let current: Library;
    try {
      current = readGuestLibrary(window.sessionStorage, guestId) ?? EMPTY_LIBRARY;
    } catch (error) {
      console.error("Could not load guest library:", error);
      setWriteError(true);
      return;
    }
    const next = change(current);
    try {
      writeGuestLibrary(window.sessionStorage, guestId, next);
      window.dispatchEvent(new Event(guestChangeEvent));
    } catch (error) {
      console.error("Could not save guest library:", error);
      setWriteError(true);
    }
  }, [guestId, status]);
  const value = useMemo(
    () => ({ status, library, playlists: getPlaylists(library), tracks: getTracks(library), update }),
    [status, library, update],
  );
  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
};

const AccountLibraryProvider = ({ children }: { children: React.ReactNode }) => {
  const [status, setStatus] = useState<Status>(isFirebaseConfigured ? "loading" : "signed-out");
  const [library, setLibrary] = useState<Library>(EMPTY_LIBRARY);
  const latest = useRef<Library>(EMPTY_LIBRARY);
  const uidRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    let unsubscribeDoc: (() => void) | undefined;

    const unsubscribeAuth = onAuthStateChanged(getFirebaseAuth(), (user) => {
      unsubscribeDoc?.();
      uidRef.current = user?.uid ?? null;
      if (!user) {
        setStatus("signed-out");
        return;
      }
      unsubscribeDoc = onSnapshot(
        doc(getDb(), "users", user.uid),
        (snap) => {
          const data = { ...EMPTY_LIBRARY, ...(snap.data() as Partial<Library> | undefined) };
          latest.current = data;
          setLibrary(data);
          setStatus("ready");
        },
        (err) => {
          console.error("Firestore listen failed:", err.code, err.message);
          setStatus("error");
        },
      );
    });

    return () => {
      unsubscribeDoc?.();
      unsubscribeAuth();
    };
  }, []);

  // Applies the change locally right away, then saves it to Firestore
  const update = useCallback((change: (lib: Library) => Library) => {
    const uid = uidRef.current;
    if (!uid) return;
    const next = change(latest.current);
    latest.current = next;
    setLibrary(next);
    setDoc(doc(getDb(), "users", uid), next).catch(() => setStatus("error"));
  }, []);

  const value = useMemo(
    () => ({ status, library, playlists: getPlaylists(library), tracks: getTracks(library), update }),
    [status, library, update],
  );

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
};

export const LibraryProvider = ({ children, guestId }: { children: React.ReactNode; guestId?: string }) =>
  guestId
    ? <GuestLibraryProvider guestId={guestId}>{children}</GuestLibraryProvider>
    : <AccountLibraryProvider>{children}</AccountLibraryProvider>;
