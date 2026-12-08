import Link from "next/link";
import Tilt from "@/components/Tilt";
import InstallButton from "@/components/InstallButton";
import { VERBS, IDIOM_LIST, PHRASE_LIST, TENSES } from "@/lib/verbs";
import { BOOKS } from "@/lib/books";

export default function Home() {
  const sections = [
    {
      href: "/grammar",
      icon: "📘",
      title: "Grammar & 1000 Verbs",
      si: "ව්‍යාකරණ සහ ක්‍රියා පද 1000",
      text: `All tenses & modals. ${VERBS.length} verbs, ${IDIOM_LIST.length} idioms and ${PHRASE_LIST.length} phrases — every sentence in Positive, Positive Question, Negative & Negative Question for I, we, you, he, she, it, they.`,
      color: "#7c5cff",
    },
    {
      href: "/books",
      icon: "📚",
      title: "10 Conversation Books (PDF)",
      si: "සංවාද පොත් 10 (PDF)",
      text: `${BOOKS.length} books × 25 conversations, Beginner → Native. Read, listen, and download each book as a PDF.`,
      color: "#22d3ee",
    },
    {
      href: "/videos",
      icon: "🎬",
      title: "Conversation Videos & Reels",
      si: "සංවාද වීඩියෝ සහ රීල්ස්",
      text: "Real conversation videos with a synced transcript, word meanings and Sinhala translation, plus swipeable practice reels.",
      color: "#f59e0b",
    },
  ];
  const sentences = (VERBS.length + IDIOM_LIST.length + PHRASE_LIST.length) * TENSES.length * 28;

  return (
    <div className="space-y-14">
      {/* Hero */}
      <section className="relative grid md:grid-cols-2 gap-8 items-center pt-6">
        <div className="orb" style={{ width: 260, height: 260, left: -80, top: -40, background: "radial-gradient(circle, rgba(124,92,255,.55), transparent 70%)" }} />
        <div className="relative space-y-5">
          <span className="chip">🇱🇰 Sinhala ⇄ English</span>
          <h1 className="title-3d text-4xl sm:text-6xl leading-tight">Speak English like a native.</h1>
          <p className="si text-xl" style={{ color: "#c7d2fe" }}>ඉංග්‍රීසි ව්‍යාකරණ, සංවාද සහ වීඩියෝ — සියල්ල සිංහල තේරුම් සමඟ.</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/grammar/verbs" className="btn3d">⚡ Start with Verbs</Link>
            <Link href="/books" className="btn3d cyan">📚 Open Books</Link>
            <InstallButton big />
          </div>
          <div className="flex flex-wrap gap-2 text-sm">
            <span className="chip">{VERBS.length.toLocaleString()} verbs</span>
            <span className="chip">{sentences.toLocaleString()}+ sentences</span>
            <span className="chip">250 conversations</span>
            <span className="chip">Windows · Mac · iPhone · Android</span>
          </div>
        </div>
        <div className="flex justify-center py-10 float">
          <div className="cube-wrap">
            <div className="cube">
              <div>En</div>
              <div>සිං</div>
              <div>Aa</div>
              <div>?</div>
              <div>✓</div>
              <div>🗣</div>
            </div>
          </div>
        </div>
      </section>

      {/* Three sections */}
      <section className="grid md:grid-cols-3 gap-6">
        {sections.map((s) => (
          <Link key={s.href} href={s.href} className="block">
            <Tilt className="p-6 space-y-3">
              <div className="pop text-5xl w-16 h-16 grid place-items-center rounded-2xl" style={{ background: `${s.color}33`, boxShadow: `0 8px 0 ${s.color}55` }}>
                {s.icon}
              </div>
              <h2 className="pop text-xl font-bold">{s.title}</h2>
              <p className="si" style={{ color: s.color }}>{s.si}</p>
              <p className="text-sm" style={{ color: "var(--muted)" }}>{s.text}</p>
              <span className="pop2 inline-block font-semibold" style={{ color: s.color }}>Open →</span>
            </Tilt>
          </Link>
        ))}
      </section>

      {/* Pattern preview */}
      <section className="card3d p-6">
        <h2 className="text-2xl font-bold mb-1">One sentence → every pattern</h2>
        <p className="si mb-4" style={{ color: "var(--muted)" }}>එක් වාක්‍යයක් → සියලු රටා (ධනාත්මක, ප්‍රශ්න, නිෂේධ, නිෂේධ ප්‍රශ්න)</p>
        <div className="scroll-x">
          <table className="pt min-w-[640px]">
            <thead>
              <tr><th></th><th>Positive</th><th>Positive Question</th><th>Negative</th><th>Negative Question</th></tr>
            </thead>
            <tbody>
              <tr><td>He</td><td>He eats rice every day.</td><td>Does he eat rice every day?</td><td>He doesn't eat rice every day.</td><td>Doesn't he eat rice every day?</td></tr>
              <tr><td>සිංහල</td><td className="si">ඔහු දිනපතා බත් කනවා.</td><td className="si">ඔහු දිනපතා බත් කනවාද?</td><td className="si">ඔහු දිනපතා බත් කන්නේ නැහැ.</td><td className="si">ඔහු දිනපතා බත් කන්නේ නැද්ද?</td></tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
