"use client";

import { useSyncExternalStore } from "react";

export type Lang = "en" | "si";
export type Theme = "light" | "dark";

import { PREF_KEYS as KEY } from "./prefs-script";

function subscribe(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-lang", "data-theme"] });
  return () => mo.disconnect();
}

function read<T extends string>(attr: "lang" | "theme", fallback: T): T {
  return (document.documentElement.dataset[attr] as T) || fallback;
}

export function useLang(): [Lang, (l: Lang) => void] {
  const lang = useSyncExternalStore(subscribe, () => read<Lang>("lang", "en"), () => "en" as Lang);
  const set = (l: Lang) => {
    document.documentElement.dataset.lang = l;
    document.documentElement.lang = l;
    try {
      localStorage.setItem(KEY.lang, l);
    } catch {}
  };
  return [lang, set];
}

export function useTheme(): [Theme, (t: Theme) => void] {
  const theme = useSyncExternalStore(subscribe, () => read<Theme>("theme", "light"), () => "light" as Theme);
  const set = (t: Theme) => {
    document.documentElement.dataset.theme = t;
    try {
      localStorage.setItem(KEY.theme, t);
    } catch {}
  };
  return [theme, set];
}

/** Pick the string for the current language (for placeholders, titles, alerts). */
export function useT() {
  const [lang] = useLang();
  return (en: string, si: string) => (lang === "si" ? si : en);
}
