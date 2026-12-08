import Link from "next/link";
import Book3D from "@/components/Book3D";
import PageHeader from "@/components/PageHeader";
import Tr from "@/components/Tr";
import { BOOKS, FLIGHT_BOOK } from "@/lib/books";

export const metadata = { title: "Conversation Books – English Master 3D" };

export default function BooksPage() {
  return (
    <div className="space-y-10">
      <PageHeader
        eyebrow={{ en: "Beginner → Native", si: "ආරම්භක → ස්වදේශීය" }}
        title={{ en: "Conversation Books", si: "සංවාද පොත්" }}
        text={{
          en: `${BOOKS.length} books with 25 conversations each. Listen to every line, read the Sinhala meaning and download each book as a PDF.`,
          si: `සංවාද 25 බැගින් වූ පොත් ${BOOKS.length}. සෑම පේළියකටම සවන් දී, සිංහල තේරුම කියවා, එක් එක් පොත PDF ලෙස බාගන්න.`,
        }}
      />

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-4 gap-y-6">
        {BOOKS.map((b) => (
          <div key={b.n} className="text-center">
            <Book3D href={`/books/${b.n}`} n={b.n} level={b.level} title={b.title} color={b.color} />
            <div className="text-sm font-semibold mt-1">{b.level}</div>
            <div className="si text-xs" style={{ color: "var(--muted)" }}>{b.levelSi}</div>
          </div>
        ))}
      </div>

      <section className="card3d p-6 flex flex-col sm:flex-row items-center gap-6">
        <Book3D href="/books/flight" n="✈️" level={FLIGHT_BOOK.level} title="Pilot & Cabin Crew Announcements" color={FLIGHT_BOOK.color} />
        <div className="space-y-3">
          <div className="eyebrow"><Tr en="With voice" si="හඬ සමඟ" /></div>
          <h2 className="text-2xl font-bold"><Tr en="Flight Announcements" si="ගුවන් ගමන් නිවේදන" /></h2>
          <p style={{ color: "var(--muted)" }}>
            <Tr
              en={`${FLIGHT_BOOK.conversations.length} real-style announcements from the captain and cabin crew: boarding, safety demo, take-off, turbulence, descent and landing.`}
              si={`කපිතාන් සහ කාර්ය මණ්ඩලයේ සැබෑ ආකාරයේ නිවේදන ${FLIGHT_BOOK.conversations.length}: ගුවන් යානයට ගොඩවීම, ආරක්ෂක පෙන්වීම, ගුවන්ගත වීම, කැළඹීම, පහළට බැසීම සහ ගොඩබෑම.`}
            />
          </p>
          <Link href="/books/flight" className="btn3d">▶ <Tr en="Listen now" si="දැන් සවන් දෙන්න" /></Link>
        </div>
      </section>
    </div>
  );
}
