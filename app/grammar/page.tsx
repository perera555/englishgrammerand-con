import PdfBar from "@/components/PdfBar";
import Link from "next/link";
import GrammarTopics from "@/components/GrammarTopics";
import { TOPICS } from "@/lib/grammar";
import { VERBS, IDIOM_LIST, PHRASE_LIST } from "@/lib/verbs";
import { BE_LIST } from "@/lib/be";

export const metadata = { title: "Grammar – English Master 3D" };

export default function GrammarPage() {
  const cards = [
    { href: "/grammar/be", icon: "🙂", title: `Verb Be · ${BE_LIST.length}`, si: "am / is / are", color: "#34d399" },
    { href: "/grammar/verbs", icon: "⚡", title: `${VERBS.length} Verbs`, si: "ක්‍රියා පද", color: "#7c5cff" },
    { href: "/grammar/idioms", icon: "💡", title: `${IDIOM_LIST.length} Idioms`, si: "වාග් ප්‍රයෝග", color: "#22d3ee" },
    { href: "/grammar/phrases", icon: "💬", title: `${PHRASE_LIST.length} Phrases`, si: "වාක්‍ය ඛණ්ඩ", color: "#f59e0b" },
  ];
  return (
    <div className="space-y-8">
      <header>
        <h1 className="title-3d text-4xl">Grammar</h1>
        <p className="si" style={{ color: "var(--muted)" }}>ඉංග්‍රීසි ව්‍යාකරණ — සියලු කාල, රටා සහ සිංහල තේරුම්</p>
      </header>
      <PdfBar kind="grammar" />
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <Link key={c.href} href={c.href} className="card3d p-5 flex items-center gap-4 hover:-translate-y-1">
            <span className="text-4xl w-14 h-14 grid place-items-center rounded-2xl" style={{ background: `${c.color}33`, boxShadow: `0 6px 0 ${c.color}66` }}>{c.icon}</span>
            <div>
              <div className="font-bold text-lg">{c.title}</div>
              <div className="si text-sm" style={{ color: c.color }}>{c.si} · all patterns</div>
            </div>
          </Link>
        ))}
      </div>
      <GrammarTopics topics={TOPICS} verbs={VERBS} />
    </div>
  );
}
