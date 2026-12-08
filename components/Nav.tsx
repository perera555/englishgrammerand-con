"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import InstallButton from "./InstallButton";

const LINKS = [
  { href: "/", label: "Home", icon: "🏠" },
  { href: "/grammar", label: "Grammar", icon: "📘" },
  { href: "/grammar/verbs", label: "1000 Verbs", icon: "⚡" },
  { href: "/books", label: "Books", icon: "📚" },
  { href: "/videos", label: "Videos", icon: "🎬" },
];

export default function Nav() {
  const path = usePathname();
  const [user, setUser] = useState<{ name: string } | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setUser(d?.user ?? null))
      .catch(() => {});
  }, [path]);

  const active = (h: string) => (h === "/" ? path === "/" : path.startsWith(h) && !(h === "/grammar" && path.startsWith("/grammar/verbs")));

  return (
    <header className="no-print sticky top-0 z-40 backdrop-blur-xl" style={{ background: "rgba(7,11,29,.7)", borderBottom: "1px solid var(--card-b)" }}>
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center gap-3">
        <Link href="/" className="flex items-center gap-2 font-extrabold text-lg mr-2">
          <span className="grid place-items-center w-9 h-9 rounded-xl" style={{ background: "linear-gradient(135deg,#7c5cff,#22d3ee)", boxShadow: "0 4px 0 #3b25a8" }}>
            En
          </span>
          <span className="hidden sm:inline">English Master</span>
        </Link>
        <nav className="hidden md:flex items-center gap-1">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={`chip ${active(l.href) ? "on" : ""}`}>
              {l.icon} {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <InstallButton />
          {user ? (
            <Link href="/account" className="btn3d sm cyan">👤 {user.name.split(" ")[0]}</Link>
          ) : (
            <Link href="/login" className="btn3d sm cyan">Login</Link>
          )}
          <button className="md:hidden btn3d sm ghost" onClick={() => setOpen((o) => !o)} aria-label="Menu">☰</button>
        </div>
      </div>
      {open && (
        <nav className="md:hidden px-4 pb-3 flex flex-wrap gap-2" onClick={() => setOpen(false)}>
          {[...LINKS, { href: "/grammar/idioms", label: "Idioms", icon: "💡" }, { href: "/grammar/phrases", label: "Phrases", icon: "💬" }, { href: "/admin", label: "Admin", icon: "🔐" }].map((l) => (
            <Link key={l.href} href={l.href} className={`chip ${active(l.href) ? "on" : ""}`}>
              {l.icon} {l.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
