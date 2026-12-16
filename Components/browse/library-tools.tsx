"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { theme } from "@/lib/lib";
import AddTrackForm from "@/Components/browse/add-track-form";
import ImportPlaylistForm from "@/Components/browse/import-playlist-form";
import NewPlaylistForm from "@/Components/browse/new-playlist-form";

type Props = { disabled: boolean };

const tabs = ["New playlist", "Import playlist", "Add track"] as const;

const LibraryTools = ({ disabled }: Props) => {
  const [selected, setSelected] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    let next = selected;
    if (event.key === "ArrowRight") next = (selected + 1) % tabs.length;
    else if (event.key === "ArrowLeft") next = (selected + tabs.length - 1) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    else return;
    event.preventDefault();
    setSelected(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <details className={theme.card}>
      <summary className="min-h-11 cursor-pointer py-2 font-serif text-xl font-semibold text-slate-900 transition hover:text-rose-600 active:scale-[0.99]">
        Add to your library
      </summary>
      <div role="tablist" aria-label="Library tools" onKeyDown={handleKeyDown} className="mt-2 grid grid-cols-3 gap-1 rounded-xl bg-rose-50 p-1">
        {tabs.map((tab, index) => (
          <button
            key={tab}
            ref={(element) => { tabRefs.current[index] = element; }}
            id={`${id}-tab-${index}`}
            type="button"
            role="tab"
            aria-selected={selected === index}
            aria-controls={`${id}-panel-${index}`}
            tabIndex={selected === index ? 0 : -1}
            onClick={() => setSelected(index)}
            className={`min-h-11 cursor-pointer rounded-lg px-1 text-sm font-medium transition active:scale-95 focus-visible:outline-2 focus-visible:outline-rose-400 ${
              selected === index ? "bg-surface text-rose-600 shadow-sm" : "text-slate-600 hover:bg-surface/60"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>
      <div id={`${id}-panel-0`} role="tabpanel" aria-labelledby={`${id}-tab-0`} hidden={selected !== 0} className="mt-4">
        <NewPlaylistForm disabled={disabled} />
      </div>
      <div id={`${id}-panel-1`} role="tabpanel" aria-labelledby={`${id}-tab-1`} hidden={selected !== 1} className="mt-4">
        <ImportPlaylistForm disabled={disabled} />
      </div>
      <div id={`${id}-panel-2`} role="tabpanel" aria-labelledby={`${id}-tab-2`} hidden={selected !== 2} className="mt-4">
        <AddTrackForm disabled={disabled} />
      </div>
    </details>
  );
};

export default LibraryTools;
