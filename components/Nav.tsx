"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useState } from "react";
import { PREF_KEYS } from "@/lib/prefs-script";
import InstallButton from "./InstallButton";
import Tr from "./Tr";
import { useLang, useTheme, useT } from "@/lib/prefs";

const LINKS = [
  { href: "/", en: "Home", si: "මුල් පිටුව", icon: "🏠" },
  { href: "/grammar", en: "Grammar", si: "ව්‍යාකරණ", icon: "📘" },
  { href: "/books", en: "Books", si: "පොත්", icon: "📚" },
  { href: "/videos", en: "Videos", si: "වීඩියෝ", icon: "🎬" },
  { href: "/shadowing", en: "Shadowing", si: "Shadowing", icon: "🗣️" },
];
const MORE = [
  { href: "/grammar/verbs", en: "1000 Verbs", si: "ක්‍රියා පද", icon: "⚡" },
  { href: "/grammar/be", en: "Verb Be", si: "Verb Be", icon: "🙂" },
  { href: "/grammar/either", en: "Either", si: "Either", icon: "↔️" },
  { href: "/grammar/neither", en: "Neither", si: "Neither", icon: "🚫" },
  { href: "/grammar/if", en: "If", si: "If", icon: "🔀" },
  { href: "/grammar/would", en: "Would", si: "Would", icon: "🤔" },
  { href: "/grammar/used-to", en: "Used to", si: "Used to", icon: "🕰️" },
  { href: "/grammar/idioms", en: "Idioms", si: "වාග් ප්‍රයෝග", icon: "💡" },
  { href: "/grammar/phrases", en: "Phrases", si: "වාක්‍ය ඛණ්ඩ", icon: "💬" },
  { href: "/books/flight", en: "Flight", si: "ගුවන් ගමන", icon: "✈️" },
  { href: "/grammar/print/all", en: "All-in-one PDF", si: "සියල්ල එක PDF එකක", icon: "📚" },
  { href: "/admin", en: "Admin", si: "පරිපාලක", icon: "🔐" },
];

export function LangSwitch() {
  const [lang, setLang] = useLang();
  return (
    <div className="seg" role="group" aria-label="Language / භාෂාව">
      <button className={lang === "en" ? "on" : ""} onClick={() => setLang("en")} aria-pressed={lang === "en"}>
        EN
      </button>
      <button className={`si ${lang === "si" ? "on" : ""}`} onClick={() => setLang("si")} aria-pressed={lang === "si"}>
        සිං
      </button>
    </div>
  );
}

function ThemeSwitch() {
  const [theme, setTheme] = useTheme();
  const t = useT();
  const dark = theme === "dark";
  return (
    <button
      className="icon-btn"
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={dark ? t("Light mode", "එළිය මාදිලිය") : t("Dark mode", "අඳුරු මාදිලිය")}
      title={dark ? t("Light mode", "එළිය මාදිලිය") : t("Dark mode", "අඳුරු මාදිලිය")}
    >
      {dark ? "☀️" : "🌙"}
    </button>
  );
}

export default function Nav() {
  // In development React's remount clears the language/theme the head script set; put them back (no-op in production)
  useLayoutEffect(() => {
    const d = document.documentElement;
    d.dataset.lang = localStorage.getItem(PREF_KEYS.lang) === "si" ? "si" : "en";
    d.dataset.theme = localStorage.getItem(PREF_KEYS.theme) === "dark" ? "dark" : "light";
  }, []);

  const path = usePathname();
  const t = useT();
  const [user, setUser] = useState<{ name: string } | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setUser(d?.user ?? null))
      .catch(() => {});
    setOpen(false);
  }, [path]);

  const active = (h: string) =>
    h === "/" ? path === "/" : path === h || (path.startsWith(h + "/") && !(h === "/grammar" && path.startsWith("/grammar/verbs")));

  return (
    <header className="no-print sticky top-0 z-40 site-nav">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-2">
        <Link href="/" className="flex items-center gap-2 font-extrabold text-lg mr-3 shrink-0">
          <span className="grid place-items-center w-9 h-9 rounded-xl text-white text-sm" style={{ background: "linear-gradient(135deg,#6d4aff,#22d3ee)", boxShadow: "0 3px 0 #3f22c2" }}>
            En
          </span>
          <span className="hidden sm:inline">
            English Master <span style={{ color: "var(--primary)" }}>3D</span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={`nav-link ${active(l.href) ? "on" : ""}`}>
              <span aria-hidden>{l.icon}</span> <Tr en={l.en} si={l.si} />
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <LangSwitch />
          <ThemeSwitch />
          <span className="hidden md:inline-flex">
            <InstallButton />
          </span>
          {user ? (
            <Link href="/account" className="btn3d sm cyan hidden sm:inline-flex">👤 {user.name.split(" ")[0]}</Link>
          ) : (
            <Link href="/login" className="btn3d sm hidden sm:inline-flex">
              <Tr en="Log in" si="පිවිසෙන්න" />
            </Link>
          )}
          <button className="icon-btn lg:hidden" onClick={() => setOpen((o) => !o)} aria-label={t("Menu", "මෙනුව")} aria-expanded={open}>
            {open ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {open && (
        <nav className="lg:hidden border-t px-4 py-3 grid grid-cols-2 sm:grid-cols-3 gap-1" style={{ borderColor: "var(--border)" }}>
          {[...LINKS, ...MORE].map((l) => (
            <Link key={l.href} href={l.href} className={`nav-link ${active(l.href) ? "on" : ""}`}>
              <span aria-hidden>{l.icon}</span> <Tr en={l.en} si={l.si} />
            </Link>
          ))}
          <Link href={user ? "/account" : "/login"} className="nav-link sm:hidden">
            👤 {user ? user.name.split(" ")[0] : <Tr en="Log in" si="පිවිසෙන්න" />}
          </Link>
          <div className="col-span-2 sm:col-span-3 pt-2 md:hidden">
            <InstallButton />
          </div>
        </nav>
      )}
    </header>
  );
}
