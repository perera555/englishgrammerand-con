"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Book } from "@/lib/books/parse";
import ConversationPlayer from "./ConversationPlayer";

export default function BookReader({ book, pdfHref, printHref }: { book: Book; pdfHref?: string; printHref?: string }) {
  const [sel, setSel] = useState(0);
  const [done, setDone] = useState<Set<string>>(new Set());
  const [loggedIn, setLoggedIn] = useState(false);
  const conv = book.conversations[sel];

  useEffect(() => {
    fetch("/api/progress")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.items) {
          setLoggedIn(true);
          setDone(new Set(d.items as string[]));
        }
      })
      .catch(() => {});
  }, []);

  const markDone = async (id: string) => {
    if (!loggedIn) return;
    setDone((s) => new Set(s).add(id));
    await fetch("/api/progress", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ item: id }) });
  };

  const count = book.conversations.filter((c) => done.has(c.id)).length;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end gap-4">
        <div>
          <span className="chip" style={{ background: `${book.color}33`, borderColor: book.color }}>{book.level} · <span className="si">{book.levelSi}</span></span>
          <h1 className="title-3d text-4xl mt-2">{book.n ? `Book ${book.n}: ` : ""}{book.title}</h1>
          {loggedIn && <p className="text-sm mt-1" style={{ color: "var(--ok)" }}>✓ {count} / {book.conversations.length} completed</p>}
        </div>
        <div className="ml-auto flex flex-wrap gap-2 no-print">
          {pdfHref && <a href={pdfHref} download className="btn3d gold">⬇ Download PDF</a>}
          {printHref && <Link href={printHref} className="btn3d ghost">🖨 Print / Save PDF</Link>}
        </div>
      </header>

      <div className="grid lg:grid-cols-[320px_1fr] gap-6">
        <aside className="card3d p-3 space-y-1 h-max lg:sticky lg:top-20 max-h-[75vh] overflow-y-auto">
          {book.conversations.map((c, i) => (
            <button
              key={c.id}
              onClick={() => setSel(i)}
              className="w-full text-left rounded-xl px-3 py-2 transition flex gap-2"
              style={{ background: sel === i ? "linear-gradient(180deg,#8f74ff,#6a46ff)" : "transparent", boxShadow: sel === i ? "0 4px 0 #4527c9" : "none" }}
            >
              <span className="opacity-60 w-6 shrink-0">{done.has(c.id) ? "✅" : `${i + 1}.`}</span>
              <span>
                <span className="block text-sm font-semibold">{c.title}</span>
                <span className="block si text-xs opacity-75">{c.si}</span>
              </span>
            </button>
          ))}
        </aside>
        <div className="space-y-3">
          <ConversationPlayer key={conv.id} title={conv.title} si={conv.si} lines={conv.lines} onComplete={() => markDone(conv.id)} />
          <div className="flex justify-between no-print">
            <button className="btn3d ghost" disabled={sel === 0} onClick={() => setSel((s) => s - 1)}>← Previous</button>
            {loggedIn ? (
              <button className="btn3d cyan" onClick={() => markDone(conv.id)}>{done.has(conv.id) ? "✓ Completed" : "Mark complete"}</button>
            ) : (
              <Link href="/login" className="btn3d ghost sm self-center">Log in to save progress</Link>
            )}
            <button className="btn3d ghost" disabled={sel === book.conversations.length - 1} onClick={() => setSel((s) => s + 1)}>Next →</button>
          </div>
        </div>
      </div>
    </div>
  );
}
