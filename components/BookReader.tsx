"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Book } from "@/lib/books/parse";
import ConversationPlayer from "./ConversationPlayer";
import Tr from "./Tr";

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
          <span className="chip">{book.level} · <span className="si">{book.levelSi}</span></span>
          <h1 className="title-3d text-3xl sm:text-5xl mt-3">{book.n ? `Book ${book.n}: ` : ""}{book.title}</h1>
          {loggedIn && <p className="text-sm mt-1" style={{ color: "var(--ok)" }}>✓ {count} / {book.conversations.length} <Tr en="completed" si="අවසන්" /></p>}
        </div>
        <div className="ml-auto flex flex-wrap gap-2 no-print">
          {pdfHref && <a href={pdfHref} download className="btn3d gold">⬇ <Tr en="Download PDF" si="PDF බාගන්න" /></a>}
          {printHref && <Link href={printHref} className="btn3d ghost">🖨 <Tr en="Print" si="මුද්‍රණය" /></Link>}
        </div>
      </header>

      <div className="grid lg:grid-cols-[320px_1fr] gap-6">
        <aside className="card3d side-sticky p-3 space-y-1 h-max self-start max-h-[75vh] overflow-y-auto">
          {book.conversations.map((c, i) => (
            <button
              key={c.id}
              onClick={() => setSel(i)}
              className="w-full text-left rounded-xl px-3 py-2 transition flex gap-2"
              style={{ background: sel === i ? "var(--primary)" : "transparent", color: sel === i ? "#fff" : "inherit", boxShadow: sel === i ? "0 3px 0 var(--primary-ledge)" : "none" }}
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
            <button className="btn3d ghost" disabled={sel === 0} onClick={() => setSel((s) => s - 1)}>← <Tr en="Previous" si="පෙර" /></button>
            {loggedIn ? (
              <button className="btn3d cyan" onClick={() => markDone(conv.id)}>{done.has(conv.id) ? <>✓ <Tr en="Completed" si="අවසන්" /></> : <Tr en="Mark complete" si="අවසන් ලෙස සලකුණු කරන්න" />}</button>
            ) : (
              <Link href="/login" className="btn3d ghost sm self-center"><Tr en="Log in to save progress" si="ප්‍රගතිය සුරැකීමට පිවිසෙන්න" /></Link>
            )}
            <button className="btn3d ghost" disabled={sel === book.conversations.length - 1} onClick={() => setSel((s) => s + 1)}><Tr en="Next" si="ඊළඟ" /> →</button>
          </div>
        </div>
      </div>
    </div>
  );
}
