import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";
export type ThemePref = "auto" | "light" | "dark";
const KEY = "lexiq-theme";

/** Night is 7 PM – 6:59 AM local time. */
export function isNight(d = new Date()) {
  const h = d.getHours();
  return h >= 19 || h < 7;
}

/** Runs before paint so the theme never flashes. Auto (time-of-day) is the default. */
export const THEME_BOOT_SCRIPT = `try{var p=localStorage.getItem("${KEY}");var h=new Date().getHours();if(p==="dark"||((!p||p==="auto")&&(h>=19||h<7)))document.documentElement.classList.add("dark")}catch(e){}`;

const listeners = new Set<() => void>();

function readPref(): ThemePref {
  try {
    const p = localStorage.getItem(KEY);
    return p === "light" || p === "dark" ? p : "auto";
  } catch { return "auto"; }
}

function apply(pref: ThemePref) {
  const dark = pref === "dark" || (pref === "auto" && isNight());
  document.documentElement.classList.toggle("dark", dark);
}

let timer: ReturnType<typeof setInterval> | null = null;
function ensureTimer() {
  if (timer || typeof window === "undefined") return;
  timer = setInterval(() => {
    if (readPref() === "auto") { apply("auto"); listeners.forEach((l) => l()); }
  }, 60_000);
}

export function setTheme(pref: ThemePref) {
  try { localStorage.setItem(KEY, pref); } catch { /* storage blocked */ }
  apply(pref);
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  ensureTimer();
  listeners.add(cb);
  return () => { listeners.delete(cb); };
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe,
    () => (document.documentElement.classList.contains("dark") ? "dark" : "light"),
    () => "light");
}

export function useThemePref(): ThemePref {
  return useSyncExternalStore(subscribe, readPref, () => "auto");
}
