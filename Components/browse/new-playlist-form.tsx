"use client";

import { useState } from "react";
import { theme } from "@/lib/lib";
import { PLAYLIST_EMOJIS, addPlaylist } from "@/lib/library";
import { useLibrary } from "@/Components/library-provider";
import EmojiField from "@/Components/emoji-field";

const NewPlaylistForm = ({ disabled }: { disabled: boolean }) => {
  const { update } = useLibrary();
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState(PLAYLIST_EMOJIS[0]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !emoji) return;
    update((lib) => addPlaylist(lib, name, emoji));
    setName("");
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <h2 className="font-serif text-xl font-semibold text-slate-900">New playlist</h2>
      <label htmlFor="new-pl-name" className="text-sm font-medium">Name</label>
      <input
        id="new-pl-name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        maxLength={40}
        required
        placeholder="e.g. Rainy afternoon"
        className={theme.input}
      />
      <EmojiField id="new-pl-emoji" value={emoji} onChange={setEmoji} />
      <button type="submit" disabled={disabled || !emoji} className={`${theme.button} disabled:opacity-60`}>
        Create playlist
      </button>
    </form>
  );
};

export default NewPlaylistForm;
