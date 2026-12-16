"use client";

import type { Playlist } from "@/lib/library";

type Props = {
  legend: string;
  playlists: Playlist[];
  selected: string[];
  onChange: (tags: string[]) => void;
  idPrefix: string;
};

// Playlists act as tags: a track shows up in every playlist that is ticked here
const TagPicker = ({ legend, playlists, selected, onChange, idPrefix }: Props) => {
  const toggle = (id: string) =>
    onChange(selected.includes(id) ? selected.filter((t) => t !== id) : [...selected, id]);

  return (
    <fieldset className="flex flex-wrap gap-2">
      <legend className="mb-1 text-sm font-medium">{legend}</legend>
      {playlists.map((p) => {
        const inputId = `${idPrefix}-${p.id}`;
        const checked = selected.includes(p.id);
        return (
          <div key={p.id}>
            <input
              id={inputId}
              type="checkbox"
              checked={checked}
              onChange={() => toggle(p.id)}
              className="peer sr-only"
            />
            <label
              htmlFor={inputId}
              className={`flex min-h-11 cursor-pointer items-center rounded-full px-3 text-sm transition active:scale-95 peer-focus-visible:ring-2 peer-focus-visible:ring-rose-300 ${
                checked ? "bg-accent text-accent-fg" : "bg-surface text-slate-700 ring-1 ring-rose-200 hover:bg-rose-50"
              }`}
            >
              <span aria-hidden="true">{p.emoji} </span>
              {p.name}
            </label>
          </div>
        );
      })}
    </fieldset>
  );
};

export default TagPicker;
