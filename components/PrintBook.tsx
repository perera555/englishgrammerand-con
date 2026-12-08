import type { Book } from "@/lib/books/parse";
import PrintButton from "./PrintButton";

/** Printable / PDF layout for a book (white pages). */
export default function PrintBook({ book }: { book: Book }) {
  return (
    <div className="print-root" style={{ background: "#fff", color: "#111", borderRadius: 16, padding: 32 }}>
      <div className="no-print flex justify-end mb-4">
        <PrintButton />
      </div>
      <section className="print-page" style={{ minHeight: "90vh", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center", gap: 16 }}>
        <div style={{ width: 120, height: 120, borderRadius: 28, background: `linear-gradient(135deg, ${book.color}, #22d3ee)`, display: "grid", placeItems: "center", color: "#fff", fontSize: 48, fontWeight: 800 }}>
          {book.n || "✈"}
        </div>
        <h1 style={{ fontSize: 40, fontWeight: 800, margin: 0 }}>English Master</h1>
        <h2 style={{ fontSize: 28, margin: 0 }}>{book.n ? `Book ${book.n}: ` : ""}{book.title}</h2>
        <p style={{ fontSize: 18, margin: 0 }}>{book.level} · <span className="si">{book.levelSi}</span></p>
        <p className="si" style={{ fontSize: 16, color: "#555" }}>ඉංග්‍රීසි සංවාද — සිංහල තේරුම් සමඟ</p>
        <ol style={{ textAlign: "left", columns: 2, gap: 32, marginTop: 24, fontSize: 13 }}>
          {book.conversations.map((c) => (
            <li key={c.id}>{c.title} — <span className="si">{c.si}</span></li>
          ))}
        </ol>
      </section>
      {book.conversations.map((c, i) => (
        <section key={c.id} style={{ breakInside: "avoid", marginBottom: 28, paddingTop: 8, borderTop: "2px solid #eee" }}>
          <h3 style={{ fontSize: 20, fontWeight: 700, margin: "8px 0 2px" }}>{i + 1}. {c.title}</h3>
          <div className="si" style={{ color: "#8a5a00", marginBottom: 10 }}>{c.si}</div>
          {c.lines.map((l, j) => (
            <div key={j} style={{ marginBottom: 8, breakInside: "avoid" }}>
              <div><b style={{ color: book.color }}>{l.speaker}:</b> {l.en}</div>
              <div className="si" style={{ color: "#8a5a00", fontSize: 14, paddingLeft: 12 }}>{l.si}</div>
              {Object.keys(l.gloss).length > 0 && (
                <div style={{ fontSize: 11, color: "#666", paddingLeft: 12 }}>
                  {Object.entries(l.gloss).map(([k, v]) => (
                    <span key={k} style={{ marginRight: 10 }}><b>{k}</b> = <span className="si">{v}</span></span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
