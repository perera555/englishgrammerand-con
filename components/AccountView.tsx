"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import InstallButton from "./InstallButton";
import Tr from "./Tr";

type B = { n: number; title: string; color: string; ids: string[] };

export default function AccountView({ books }: { books: B[] }) {
  const router = useRouter();
  const [user, setUser] = useState<{ name: string; email: string } | null | undefined>(undefined);
  const [done, setDone] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        setUser(d.user);
        if (d.user)
          fetch("/api/progress")
            .then((r) => r.json())
            .then((p) => setDone(new Set(p.items ?? [])));
      });
  }, []);

  if (user === undefined) return <div className="card3d p-6 animate-pulse"><Tr en="Loading…" si="පූරණය වෙමින්…" /></div>;
  if (!user)
    return (
      <div className="card3d p-8 text-center space-y-4 max-w-md mx-auto">
        <p><Tr en="Please log in to see your account." si="ඔබගේ ගිණුම බැලීමට කරුණාකර පිවිසෙන්න." /></p>
        <div className="flex justify-center gap-3">
          <Link className="btn3d" href="/login"><Tr en="Log in" si="පිවිසෙන්න" /></Link>
          <Link className="btn3d cyan" href="/register"><Tr en="Create account" si="ගිණුමක් සාදන්න" /></Link>
        </div>
      </div>
    );

  const total = books.reduce((a, b) => a + b.ids.length, 0);
  const completed = books.reduce((a, b) => a + b.ids.filter((id) => done.has(id)).length, 0);

  return (
    <div className="space-y-6">
      <div className="card3d p-6 flex flex-wrap items-center gap-5">
        <div className="w-20 h-20 rounded-3xl grid place-items-center text-3xl font-extrabold" style={{ background: "linear-gradient(135deg,var(--primary),var(--accent))", color: "#fff", boxShadow: "0 6px 0 var(--primary-ledge)" }}>
          {user.name.charAt(0).toUpperCase()}
        </div>
        <div>
          <h1 className="title-3d text-3xl">{user.name}</h1>
          <p style={{ color: "var(--muted)" }}>{user.email}</p>
        </div>
        <div className="ml-auto flex gap-2">
          <InstallButton />
          <button
            className="btn3d red sm"
            onClick={async () => {
              await fetch("/api/auth/logout", { method: "POST" });
              router.push("/");
              router.refresh();
            }}
          >
            <Tr en="Log out" si="ඉවත් වන්න" />
          </button>
        </div>
      </div>

      <div className="card3d p-6 space-y-4">
        <div className="flex items-end justify-between">
          <h2 className="text-xl font-bold"><Tr en="My progress" si="මගේ ප්‍රගතිය" /></h2>
          <span className="font-bold" style={{ color: "var(--ok)" }}>{completed} / {total}</span>
        </div>
        <div className="h-4 rounded-full overflow-hidden" style={{ background: "var(--track)" }}>
          <div className="h-full rounded-full" style={{ width: `${(completed / total) * 100}%`, background: "linear-gradient(90deg,var(--ok),var(--accent))" }} />
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          {books.map((b) => {
            const c = b.ids.filter((id) => done.has(id)).length;
            return (
              <Link key={b.n} href={`/books/${b.n}`} className="rounded-xl p-3 flex items-center gap-3" style={{ background: "var(--soft)" }}>
                <span className="w-10 h-12 rounded-md grid place-items-center font-bold" style={{ background: b.color, color: "#fff", boxShadow: "3px 4px 0 var(--ledge)" }}>{b.n}</span>
                <span className="flex-1">
                  <span className="block text-sm font-semibold">{b.title}</span>
                  <span className="block h-2 mt-1 rounded-full" style={{ background: "var(--track)" }}>
                    <span className="block h-full rounded-full" style={{ width: `${(c / b.ids.length) * 100}%`, background: b.color }} />
                  </span>
                </span>
                <span className="text-sm">{c}/{b.ids.length}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
