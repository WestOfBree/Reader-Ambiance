// Shared design tokens and static app data
import {
  faBookOpen,
  faBookBookmark,
  faGear,
  faHeart,
  faMagnifyingGlass,
  faUserGroup,
  type IconDefinition,
} from "@fortawesome/free-solid-svg-icons";

export const theme = {
  page: "bg-gradient-to-b from-rose-50 via-rose-100 to-sky-50 text-slate-800",
  card: "rounded-2xl bg-surface/80 p-4 shadow-sm ring-1 ring-rose-100",
  bookCard: "relative overflow-hidden rounded-3xl border border-rose-200 bg-gradient-to-br from-surface via-rose-50 to-rose-100 p-4 shadow-sm ring-1 ring-rose-100",
  heading: "font-serif text-2xl font-semibold text-slate-900",
  muted: "text-sm text-slate-600",
  link: "text-rose-600 hover:underline",  
  input:
    "w-full rounded-xl border border-rose-200 bg-surface px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-rose-300",
  button:
    "min-h-12 cursor-pointer rounded-xl bg-accent px-5 py-3 text-base font-medium text-accent-fg transition hover:bg-accent-hover active:scale-95 active:bg-accent-active focus:outline-none focus:ring-2 focus:ring-rose-300",
  playButton:
    "flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-accent text-sm text-accent-fg shadow-sm transition hover:bg-accent-hover active:scale-90 active:bg-accent-active focus:outline-none focus:ring-2 focus:ring-rose-300",
  buttonGhost:
    "min-h-12 cursor-pointer rounded-xl border border-rose-200 bg-surface px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-rose-50 active:scale-95 focus:outline-none focus:ring-2 focus:ring-rose-300",
} as const;

export const NAV_TABS: readonly { href: string; label: string; icon: IconDefinition }[] = [
  { href: "/browse", label: "Browse", icon: faMagnifyingGlass },
  { href: "/library", label: "Library", icon: faBookBookmark },
  { href: "/favorites", label: "Favorites", icon: faHeart },
  { href: "/friends", label: "Friends", icon: faUserGroup },
  { href: "/profile", label: "Profile", icon: faBookOpen },
  { href: "/settings", label: "Settings", icon: faGear },
];

export type Emotion = {
  id: string;
  label: string;
  emoji: string;
  // Used to build a YouTube search until curated playlists are added
  query: string;
};

export const EMOTIONS: Emotion[] = [
  { id: "tense", label: "Bated Breath", emoji: "🗡️", query: "tense suspense ambient music reading" },
  { id: "haunted", label: "Ghosts in the Margins", emoji: "👻", query: "haunted gothic ambience reading" },
  { id: "romantic", label: "Slow Burn Sonnets", emoji: "🌸", query: "romantic piano music reading" },
  { id: "amusement", label: "Banter & Mischief", emoji: "✨", query: "playful whimsical music reading" },
  { id: "heartbreak", label: "Ugly Cry Chapters", emoji: "🥀", query: "sad heartbreak piano ambience reading" },
  { id: "wistful", label: "Wistful Yearning", emoji: "🌙", query: "wistful nostalgic ambient music reading" },
  { id: "cozy", label: "Tea & Rainy Windows", emoji: "☕", query: "cozy rain fireplace ambience reading" },
  { id: "adventure", label: "Beyond the Edge of the Map", emoji: "🗺️", query: "epic fantasy adventure music reading" },
];

export const youtubeSearchUrl = (query: string): string =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
