"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { getDb, getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase";
import { EMPTY_LIBRARY, getPlaylists, getTracks, type Library, type Playlist } from "@/lib/library";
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

export const LibraryProvider = ({ children }: { children: React.ReactNode }) => {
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
