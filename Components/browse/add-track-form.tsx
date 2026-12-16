"use client";

import { useState } from "react";
import { theme } from "@/lib/lib";
import { addTrack } from "@/lib/library";
import { parseYouTubeId } from "@/lib/tracks";
import { useLibrary } from "@/Components/library-provider";
import TagPicker from "@/Components/browse/tag-picker";

const AddTrackForm = ({ disabled }: { disabled: boolean }) => {
  const { playlists, update } = useLibrary();
  const [url, setUrl] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = parseYouTubeId(url);
    if (!id) {
      setMessage({ text: "That doesn't look like a YouTube video link.", error: true });
      return;
    }
    if (tags.length === 0) {
      setMessage({ text: "Pick at least one playlist.", error: true });
      return;
    }

    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/oembed?id=${id}`);
      const data = (await res.json()) as { title?: string; error?: string };
      if (!res.ok) {
        setMessage({ text: data.error ?? "Couldn't add that video.", error: true });
        return;
      }
      update((lib) => addTrack(lib, id, title.trim() || data.title || "Untitled track", tags));
      setUrl("");
      setTitle("");
      setMessage({ text: "Added to your library!", error: false });
    } catch {
      setMessage({ text: "Network problem — please try again.", error: true });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <h2 className="font-serif text-xl font-semibold text-slate-900">Add your own track</h2>
      <label htmlFor="track-url" className="text-sm font-medium">YouTube link</label>
      <input
        id="track-url"
        type="url"
        required
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="https://www.youtube.com/watch?v=…"
        className={theme.input}
      />
      <TagPicker legend="Playlists" idPrefix="add" playlists={playlists} selected={tags} onChange={setTags} />
      <label htmlFor="track-title" className="text-sm font-medium">
        Title <span className="font-normal text-slate-500">(optional)</span>
      </label>
      <input id="track-title" value={title} onChange={(e) => setTitle(e.target.value)} className={theme.input} />
      <button type="submit" disabled={busy || disabled} className={`${theme.button} disabled:opacity-60`}>
        {busy ? "Checking link…" : "Add to my library"}
      </button>
      <p role="status" aria-live="polite" className={message?.error ? "text-sm text-red-600" : "text-sm text-green-700"}>
        {message?.text}
      </p>
    </form>
  );
};

export default AddTrackForm;
