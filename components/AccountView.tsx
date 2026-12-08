"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import InstallButton from "./InstallButton";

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

  if (user === undefined) return <div className="card3d p-6 animate-pulse">Loading…</div>;
  if (!user)
    return (
      <div className="card3d p-8 text-center space-y-4 max-w-md mx-auto">
        <p>Please log in to see your account.</p>
        <div className="flex justify-center gap-3">
          <Link className="btn3d" href="/login">Log in</Link>
          <Link className="btn3d cyan" href="/register">Create account</Link>
        </div>
      </div>
    );

  const total = books.reduce((a, b) => a + b.ids.length, 0);
  const completed = books.reduce((a, b) => a + b.ids.filter((id) => done.has(id)).length, 0);

  return (
    <div className="space-y-6">
      <div className="card3d p-6 flex flex-wrap items-center gap-5">
        <div className="w-20 h-20 rounded-3xl grid place-items-center text-3xl font-extrabold" style={{ background: "linear-gradient(135deg,#7c5cff,#22d3ee)", boxShadow: "0 8px 0 #3b25a8" }}>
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
            Log out
          </button>
        </div>
      </div>

      <div className="card3d p-6 space-y-4">
        <div className="flex items-end justify-between">
          <h2 className="text-xl font-bold">My progress <span className="si text-sm" style={{ color: "var(--muted)" }}>· මගේ ප්‍රගතිය</span></h2>
          <span className="font-bold" style={{ color: "var(--ok)" }}>{completed} / {total}</span>
        </div>
        <div className="h-4 rounded-full overflow-hidden" style={{ background: "rgba(0,0,0,.4)", boxShadow: "inset 0 2px 6px rgba(0,0,0,.6)" }}>
          <div className="h-full rounded-full" style={{ width: `${(completed / total) * 100}%`, background: "linear-gradient(90deg,#34d399,#22d3ee)" }} />
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          {books.map((b) => {
            const c = b.ids.filter((id) => done.has(id)).length;
            return (
              <Link key={b.n} href={`/books/${b.n}`} className="rounded-xl p-3 flex items-center gap-3" style={{ background: "rgba(255,255,255,.05)" }}>
                <span className="w-10 h-12 rounded-md grid place-items-center font-bold" style={{ background: b.color, boxShadow: "3px 4px 0 rgba(0,0,0,.4)" }}>{b.n}</span>
                <span className="flex-1">
                  <span className="block text-sm font-semibold">{b.title}</span>
                  <span className="block h-2 mt-1 rounded-full" style={{ background: "rgba(0,0,0,.4)" }}>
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
