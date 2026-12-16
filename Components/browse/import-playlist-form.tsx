"use client";

import { useState } from "react";
import { theme } from "@/lib/lib";
import { PLAYLIST_EMOJIS, importPlaylist } from "@/lib/library";
import { parseYouTubePlaylistId } from "@/lib/youtube";
import { useLibrary } from "@/Components/library-provider";
import EmojiField from "@/Components/emoji-field";

type Preview = { title: string; tracks: { id: string; title: string }[]; truncated: boolean };
type Message = { text: string; error: boolean };

const ImportPlaylistForm = ({ disabled }: { disabled: boolean }) => {
  const { update } = useLibrary();
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState(PLAYLIST_EMOJIS[0]);
  const [message, setMessage] = useState<Message | null>(null);

  const lookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const list = parseYouTubePlaylistId(url);
    if (!list) {
      setMessage({ text: "That doesn't look like a YouTube playlist link.", error: true });
      return;
    }
    setBusy(true);
    setMessage(null);
    setPreview(null);
    try {
      const res = await fetch(`/api/youtube-playlist?list=${list}`);
      const data = (await res.json()) as Preview & { error?: string };
      if (!res.ok) {
        setMessage({ text: data.error ?? "Couldn't read that playlist.", error: true });
        return;
      }
      setPreview(data);
      setName(data.title.slice(0, 40));
    } catch {
      setMessage({ text: "Network problem, please try again.", error: true });
    } finally {
      setBusy(false);
    }
  };

  const confirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!preview || !name.trim() || !emoji) return;
    update((lib) => importPlaylist(lib, name, emoji, preview.tracks));
    setMessage({ text: `Imported ${preview.tracks.length} tracks into "${name.trim()}".`, error: false });
    setPreview(null);
    setUrl("");
  };

  return (
    <section aria-labelledby="import-h" className="flex flex-col gap-3">
      <h2 id="import-h" className="font-serif text-xl font-semibold text-slate-900">Import a YouTube playlist</h2>

      <form onSubmit={lookup} className="flex flex-col gap-3">
        <label htmlFor="import-url" className="text-sm font-medium">Playlist link</label>
        <input
          id="import-url"
          type="url"
          required
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://www.youtube.com/playlist?list=…"
          className={theme.input}
        />
        <p className={theme.muted}>Works with YouTube and YouTube Music links. The playlist must be public or unlisted.</p>
        <button type="submit" disabled={busy || disabled} className={`${theme.buttonGhost} disabled:opacity-60`}>
          {busy ? "Reading playlist…" : "Find playlist"}
        </button>
      </form>

      {preview && (
        <form onSubmit={confirm} className="flex flex-col gap-3 border-t border-rose-100 pt-3">
          <p className="text-sm">
            Found <strong>{preview.tracks.length}</strong> tracks
            {preview.truncated && " (the first 200 will be imported)"}.
          </p>
          <ul className="max-h-40 overflow-y-auto rounded-xl bg-rose-50 px-3 py-2 text-sm text-slate-700" aria-label="Tracks found">
            {preview.tracks.map((t) => (
              <li key={t.id} className="truncate py-0.5">{t.title}</li>
            ))}
          </ul>
          <label htmlFor="import-name" className="text-sm font-medium">New playlist name</label>
          <input
            id="import-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={40}
            required
            className={theme.input}
          />
          <EmojiField id="import-emoji" value={emoji} onChange={setEmoji} />
          <button type="submit" disabled={disabled || !emoji} className={`${theme.button} disabled:opacity-60`}>
            Import {preview.tracks.length} tracks
          </button>
        </form>
      )}

      <p role="status" aria-live="polite" className={message?.error ? "text-sm text-red-600" : "text-sm text-emerald-700"}>
        {message?.text}
      </p>
    </section>
  );
};

export default ImportPlaylistForm;
