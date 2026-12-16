"use client";

import { useSyncExternalStore } from "react";
import { theme } from "@/lib/lib";
import { readPreference, savePreference, subscribePreference, type ThemePreference } from "@/lib/theme";

const OPTIONS: { value: ThemePreference; label: string; icon: string; hint: string }[] = [
  { value: "system", label: "System", icon: "💻", hint: "Match your device" },
  { value: "light", label: "Light", icon: "☀️", hint: "Always light" },
  { value: "dark", label: "Dark", icon: "🌙", hint: "Always dark" },
];

const ThemeSetting = () => {
  const preference = useSyncExternalStore(subscribePreference, readPreference, () => "system" as ThemePreference);

  return (
    <fieldset className={`${theme.card} flex flex-col gap-3`}>
      <legend className="sr-only">Appearance</legend>
      <h2 className="font-serif text-xl font-semibold text-slate-900">Appearance</h2>
      <div className="grid grid-cols-3 gap-2">
        {OPTIONS.map((o) => (
          <label
            key={o.value}
            className={`flex min-h-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl px-2 py-3 text-center text-sm transition active:scale-95 focus-within:ring-2 focus-within:ring-rose-300 ${
              preference === o.value
                ? "bg-accent text-accent-fg"
                : "bg-surface text-slate-700 ring-1 ring-rose-200 hover:bg-rose-50"
            }`}
          >
            <input
              type="radio"
              name="theme"
              value={o.value}
              checked={preference === o.value}
              onChange={() => savePreference(o.value)}
              className="sr-only"
            />
            <span aria-hidden="true" className="text-xl">{o.icon}</span>
            <span className="font-medium">{o.label}</span>
            <span className="text-xs opacity-80">{o.hint}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
};

export default ThemeSetting;
