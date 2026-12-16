"use client";

import { useId } from "react";
import { theme } from "@/lib/lib";
import { extractEmoji } from "@/lib/emoji";
import { PLAYLIST_EMOJIS } from "@/lib/library";

type Props = { id: string; value: string; onChange: (emoji: string) => void };

// Free emoji entry (use your device's emoji keyboard) plus one-tap presets
const EmojiField = ({ id, value, onChange }: Props) => {
  const hintId = useId();
  const presets = [...new Set([value, ...PLAYLIST_EMOJIS].filter(Boolean))];

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium">Icon</label>
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(extractEmoji(e.target.value) ?? "")}
        aria-describedby={hintId}
        autoComplete="off"
        placeholder="🙂"
        className={`${theme.input} text-center text-2xl`}
      />
      <p id={hintId} className={theme.muted}>
        Type or paste any emoji, or open your keyboard&apos;s emoji picker (Windows: Win + . · Mac: Ctrl + Cmd + Space ·
        phones: the 🙂 key).
      </p>
      <div role="group" aria-label="Suggested icons" className="flex flex-wrap gap-1">
        {presets.map((em) => (
          <button
            key={em}
            type="button"
            aria-pressed={em === value}
            aria-label={`Use ${em}`}
            onClick={() => onChange(em)}
            className={`flex size-11 cursor-pointer items-center justify-center rounded-xl text-xl transition active:scale-90 focus:outline-none focus:ring-2 focus:ring-rose-300 ${
              em === value ? "bg-rose-100 ring-2 ring-rose-400" : "bg-surface ring-1 ring-rose-200 hover:bg-rose-50"
            }`}
          >
            {em}
          </button>
        ))}
      </div>
    </div>
  );
};

export default EmojiField;
