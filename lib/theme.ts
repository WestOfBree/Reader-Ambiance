// Light / dark / system theme preference, stored per device

export type ThemePreference = "system" | "light" | "dark";

export const THEME_KEY = "ra_theme";
const CHANGE_EVENT = "ra-theme-change";

// Runs before first paint (inlined in <head>) so there is no light flash in dark mode
export const THEME_INIT_SCRIPT = `try{var t=localStorage.getItem("${THEME_KEY}");var d=t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);document.documentElement.style.colorScheme=d?"dark":"light"}catch(e){}`;

export const readPreference = (): ThemePreference => {
  try {
    const value = localStorage.getItem(THEME_KEY);
    return value === "light" || value === "dark" ? value : "system";
  } catch {
    return "system";
  }
};

export const applyTheme = (pref: ThemePreference) => {
  const dark = pref === "dark" || (pref === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
};

export const savePreference = (pref: ThemePreference) => {
  try {
    if (pref === "system") localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, pref);
  } catch {
    // Storage can be blocked (private mode); the theme still applies for this visit
  }
  applyTheme(pref);
  window.dispatchEvent(new Event(CHANGE_EVENT));
};

export const subscribePreference = (callback: () => void) => {
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
};
