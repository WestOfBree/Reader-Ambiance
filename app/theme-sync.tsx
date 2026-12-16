"use client";

import { useEffect } from "react";
import { applyTheme, readPreference } from "@/lib/theme";

// Keeps "system" in step with the OS setting, and other tabs in step with this one
const ThemeSync = () => {
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    const sync = () => applyTheme(readPreference());
    media.addEventListener("change", sync);
    window.addEventListener("storage", sync);
    return () => {
      media.removeEventListener("change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return null;
};

export default ThemeSync;
