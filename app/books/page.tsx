import Book3D from "@/components/Book3D";
import { BOOKS, FLIGHT_BOOK } from "@/lib/books";

export const metadata = { title: "Conversation Books – English Master 3D" };

export default function BooksPage() {
  return (
    <div className="space-y-8">
      <header>
        <h1 className="title-3d text-4xl">Conversation Books</h1>
        <p className="si" style={{ color: "var(--muted)" }}>
          සංවාද පොත් 10 — ආරම්භක මට්ටමේ සිට ස්වදේශීය මට්ටම දක්වා. එක් පොතක සංවාද 25 බැගින්. PDF ලෙස බාගන්න.
        </p>
      </header>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {BOOKS.map((b) => (
          <div key={b.n} className="text-center">
            <Book3D href={`/books/${b.n}`} n={b.n} level={b.level} title={b.title} color={b.color} />
            <div className="si text-xs" style={{ color: "var(--muted)" }}>{b.levelSi}</div>
          </div>
        ))}
      </div>
      <section className="card3d p-6 flex flex-col sm:flex-row items-center gap-6">
        <Book3D href="/books/flight" n="✈️" level={FLIGHT_BOOK.level} title="Pilot & Cabin Crew Announcements" color={FLIGHT_BOOK.color} />
        <div className="space-y-2">
          <h2 className="text-2xl font-bold">Flight Announcements (with voice)</h2>
          <p className="si" style={{ color: "#fcd34d" }}>ගුවන් යානා නිවේදන — පිටත්වීමට පෙර සහ ගොඩබැසීමට පෙර කපිතාන් සහ කාර්ය මණ්ඩල නිවේදන</p>
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            {FLIGHT_BOOK.conversations.length} real-style announcements: boarding, safety demo, take-off, turbulence, descent, landing and more. Press ▶ to hear the captain & crew.
          </p>
        </div>
      </section>
    </div>
  );
}
