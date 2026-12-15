import Link from "next/link";
import PdfBar from "@/components/PdfBar";
import GrammarTopics from "@/components/GrammarTopics";
import PageHeader from "@/components/PageHeader";
import Tr from "@/components/Tr";
import { TOPICS } from "@/lib/grammar";
import { VERBS, IDIOM_LIST, PHRASE_LIST } from "@/lib/verbs";
import { BE_LIST } from "@/lib/be";

export const metadata = { title: "Grammar – English Master 3D" };

export default function GrammarPage() {
  const cards = [
    { href: "/grammar/be", icon: "🙂", tint: "var(--ok-soft)", title: { en: `Verb Be · ${BE_LIST.length}`, si: `Verb Be · ${BE_LIST.length}` }, sub: { en: "am / was / have been … 9 tenses", si: "am / was / have been … කාල 9" } },
    { href: "/grammar/verbs", icon: "⚡", tint: "var(--primary-soft)", title: { en: `${VERBS.length} Verbs`, si: `ක්‍රියා පද ${VERBS.length}` }, sub: { en: "18 tenses, every pattern", si: "කාල 18, සියලු රටා" } },
    { href: "/grammar/either", icon: "↔️", tint: "var(--primary-soft)", title: { en: "Either · 250", si: "Either · 250" }, sub: { en: "I don't … either · all tenses", si: "මමත් … නැහැ · සියලු කාල" } },
    { href: "/grammar/neither", icon: "🚫", tint: "var(--danger-soft)", title: { en: "Neither · 250", si: "Neither · 250" }, sub: { en: "… and neither do I · all tenses", si: "… මමත් නැහැ · සියලු කාල" } },
    { href: "/grammar/if", icon: "🔀", tint: "var(--accent-soft)", title: { en: "If · 1000", si: "If · 1000" }, sub: { en: "zero, 1st, 2nd, 3rd conditional", si: "කොන්දේසි වාක්‍ය 4 ම" } },
    { href: "/grammar/would", icon: "🤔", tint: "var(--gold-soft)", title: { en: "Would · 1000", si: "Would · 1000" }, sub: { en: "would, would have, would like, would rather", si: "would සියලු භාවිත" } },
    { href: "/grammar/used-to", icon: "🕰️", tint: "var(--ok-soft)", title: { en: "Used to · 1000", si: "Used to · 1000" }, sub: { en: "used to, be used to, get used to", si: "පුරුද්ද — used to" } },
    { href: "/grammar/idioms", icon: "💡", tint: "var(--accent-soft)", title: { en: `${IDIOM_LIST.length} Idioms`, si: `වාග් ප්‍රයෝග ${IDIOM_LIST.length}` }, sub: { en: "with meanings", si: "තේරුම් සමඟ" } },
    { href: "/grammar/phrases", icon: "💬", tint: "var(--gold-soft)", title: { en: `${PHRASE_LIST.length} Phrases`, si: `වාක්‍ය ඛණ්ඩ ${PHRASE_LIST.length}` }, sub: { en: "everyday English", si: "එදිනෙදා ඉංග්‍රීසි" } },
  ];
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={{ en: `${TOPICS.length} topics`, si: `මාතෘකා ${TOPICS.length}` }}
        title={{ en: "English Grammar", si: "ඉංග්‍රීසි ව්‍යාකරණ" }}
        text={{ en: "Every tense, rule and pattern — explained in English and Sinhala with examples.", si: "සියලු කාල, නීති සහ රටා — උදාහරණ සමඟ ඉංග්‍රීසියෙන් සහ සිංහලෙන් පැහැදිලි කර ඇත." }}
      />
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((c) => (
          <Link key={c.href} href={c.href} className="card3d p-5 flex items-center gap-4">
            <span className="text-3xl w-14 h-14 shrink-0 grid place-items-center rounded-2xl" style={{ background: c.tint }} aria-hidden>{c.icon}</span>
            <div>
              <div className="font-bold text-lg"><Tr en={c.title.en} si={c.title.si} /></div>
              <div className="text-sm" style={{ color: "var(--muted)" }}><Tr en={c.sub.en} si={c.sub.si} /></div>
            </div>
          </Link>
        ))}
      </div>
      <GrammarTopics topics={TOPICS} verbs={VERBS} />
      <PdfBar kind="grammar" />
    </div>
  );
}
