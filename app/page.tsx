import Link from "next/link";
import InstallButton from "@/components/InstallButton";
import Tr from "@/components/Tr";
import { VERBS, IDIOM_LIST, PHRASE_LIST, TENSES } from "@/lib/verbs";
import { BE_LIST } from "@/lib/be";
import { BE_TENSES } from "@/lib/be/engine";
import { BOOKS } from "@/lib/books";

export default function Home() {
  const sentences = (VERBS.length + IDIOM_LIST.length + PHRASE_LIST.length) * TENSES.length * 28 + BE_LIST.length * 28 * BE_TENSES.length;
  const conversations = BOOKS.reduce((a, b) => a + b.conversations.length, 0);

  const sections = [
    {
      href: "/grammar",
      icon: "📘",
      tint: "var(--primary-soft)",
      title: { en: "Grammar", si: "ව්‍යාකරණ" },
      text: { en: "23 topics — every tense, modal and rule with examples and tables.", si: "මාතෘකා 23 — සියලු කාල, රටා සහ නීති උදාහරණ සමඟ." },
    },
    {
      href: "/grammar/verbs",
      icon: "⚡",
      tint: "var(--gold-soft)",
      title: { en: `${VERBS.length} Verbs`, si: `ක්‍රියා පද ${VERBS.length}` },
      text: {
        en: `18 tenses × 7 pronouns × 4 forms. Plus ${IDIOM_LIST.length} idioms and ${PHRASE_LIST.length} phrases.`,
        si: `කාල 18 × සර්වනාම 7 × රටා 4. වාග් ප්‍රයෝග ${IDIOM_LIST.length} සහ වාක්‍ය ඛණ්ඩ ${PHRASE_LIST.length} ද ඇත.`,
      },
    },
    {
      href: "/grammar/be",
      icon: "🙂",
      tint: "var(--ok-soft)",
      title: { en: `Verb Be · ${BE_LIST.length}`, si: `Verb Be · ${BE_LIST.length}` },
      text: { en: "am / is / are tables: I am happy. Am I happy? Am I not happy?", si: "am / is / are වගු: මම සතුටින්. මම සතුටින්ද? මම සතුටින් නැද්ද?" },
    },
    {
      href: "/books",
      icon: "📚",
      tint: "var(--accent-soft)",
      title: { en: `${BOOKS.length} Conversation Books`, si: `සංවාද පොත් ${BOOKS.length}` },
      text: { en: `${conversations} conversations from Beginner to Native. Listen, read and download as PDF.`, si: `ආරම්භක සිට ස්වදේශීය මට්ටම දක්වා සංවාද ${conversations}. සවන් දෙන්න, කියවන්න, PDF ලෙස බාගන්න.` },
    },
    {
      href: "/videos",
      icon: "🎬",
      tint: "var(--danger-soft)",
      title: { en: "Videos & Reels", si: "වීඩියෝ සහ රීල්ස්" },
      text: { en: "Real conversation videos with a synced transcript and Sinhala meanings.", si: "සමමුහුර්ත පිටපත සහ සිංහල තේරුම් සමඟ සැබෑ සංවාද වීඩියෝ." },
    },
    {
      href: "/shadowing",
      icon: "🗣️",
      tint: "var(--ok-soft)",
      title: { en: "Shadowing Practice", si: "Shadowing පුහුණුව" },
      text: { en: "Listen, speak along and get your pronunciation checked, sentence by sentence.", si: "සවන් දී, සමඟම කියා, වාක්‍යයෙන් වාක්‍යය ඔබේ උච්චාරණය පරීක්ෂා කරගන්න." },
    },
    {
      href: "/grammar/print/all",
      icon: "📥",
      tint: "var(--gold-soft)",
      title: { en: "All-in-One PDF", si: "සියල්ල එක PDF එකක" },
      text: { en: "Grammar, all 18 tenses, Verb Be, Either, Neither, verbs, idioms and phrases — one book to print or save as PDF.", si: "ව්‍යාකරණ, කාල 18, Verb Be, Either, Neither, ක්‍රියා පද, වාග් ප්‍රයෝග සහ වාක්‍ය ඛණ්ඩ — මුද්‍රණයට හෝ PDF ලෙස සුරැකීමට එක පොතක්." },
    },
    {
      href: "/books/flight",
      icon: "✈️",
      tint: "var(--primary-soft)",
      title: { en: "Flight Announcements", si: "ගුවන් ගමන් නිවේදන" },
      text: { en: "Pilot and cabin crew announcements before take-off and landing.", si: "ගුවන් ගමනට පෙර සහ ගොඩබෑමට පෙර නියමු සහ කාර්ය මණ්ඩල නිවේදන." },
    },
  ];

  const steps = [
    { n: 1, en: "Choose a lesson", si: "පාඩමක් තෝරන්න", ten: "Start with grammar, verbs or a conversation book.", tsi: "ව්‍යාකරණ, ක්‍රියා පද හෝ සංවාද පොතකින් අරඹන්න." },
    { n: 2, en: "Listen and read", si: "සවන් දී කියවන්න", ten: "Press 🔊 to hear every sentence. Sinhala meaning is always under it.", tsi: "🔊 ඔබා සෑම වාක්‍යයක්ම අසන්න. සිංහල තේරුම සැමවිටම යටින් ඇත." },
    { n: 3, en: "Practise every pattern", si: "සෑම රටාවක්ම පුහුණු වන්න", ten: "Positive, question, negative and negative question for every person.", tsi: "සෑම පුද්ගලයෙකුටම ධනාත්මක, ප්‍රශ්න, නිෂේධ සහ නිෂේධ ප්‍රශ්න." },
  ];

  return (
    <div className="space-y-16">
      {/* Hero */}
      <section className="grid md:grid-cols-[1.25fr_1fr] gap-10 items-center pt-4">
        <div className="space-y-6">
          <span className="chip">🇱🇰 <Tr en="English with Sinhala meanings" si="සිංහල තේරුම් සමඟ ඉංග්‍රීසි" /></span>
          <h1 className="title-3d text-4xl sm:text-6xl">
            <Tr en="Speak English with confidence." si="විශ්වාසයෙන් ඉංග්‍රීසි කතා කරන්න." />
          </h1>
          <p className="text-lg max-w-xl" style={{ color: "var(--muted)" }}>
            <Tr
              en="Grammar, 1000+ verbs, conversation books and real videos — every sentence explained in Sinhala."
              si="ව්‍යාකරණ, ක්‍රියා පද 1000+, සංවාද පොත් සහ සැබෑ වීඩියෝ — සෑම වාක්‍යයක්ම සිංහලෙන් පැහැදිලි කර ඇත."
            />
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/grammar" className="btn3d">📘 <Tr en="Start learning" si="ඉගෙනීම අරඹන්න" /></Link>
            <Link href="/books" className="btn3d ghost">📚 <Tr en="Conversation books" si="සංවාද පොත්" /></Link>
            <InstallButton big />
          </div>
          <dl className="grid grid-cols-3 gap-3 max-w-lg pt-2">
            {[
              { v: VERBS.length.toLocaleString(), en: "verbs", si: "ක්‍රියා පද" },
              { v: `${Math.round(sentences / 1000).toLocaleString()}k+`, en: "sentences", si: "වාක්‍ය" },
              { v: String(conversations), en: "conversations", si: "සංවාද" },
            ].map((s) => (
              <div key={s.en} className="card3d px-4 py-3">
                <dt className="text-2xl font-extrabold" style={{ color: "var(--primary)" }}>{s.v}</dt>
                <dd className="text-xs" style={{ color: "var(--muted)" }}><Tr en={s.en} si={s.si} /></dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="hidden md:flex justify-center py-8 float" aria-hidden>
          <div className="cube-wrap">
            <div className="cube">
              <div>En</div>
              <div className="si">සිං</div>
              <div>Aa</div>
              <div>?</div>
              <div>✓</div>
              <div>🗣</div>
            </div>
          </div>
        </div>
      </section>

      {/* Sections */}
      <section className="space-y-5">
        <div>
          <div className="eyebrow"><Tr en="Everything in one place" si="සියල්ල එකම තැනක" /></div>
          <h2 className="section-title mt-1"><Tr en="What do you want to learn today?" si="අද ඔබ ඉගෙන ගන්න කැමති මොනවාද?" /></h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {sections.map((s) => (
            <Link key={s.href} href={s.href} className="card3d p-6 flex flex-col gap-3">
              <span className="text-3xl w-14 h-14 grid place-items-center rounded-2xl" style={{ background: s.tint }} aria-hidden>
                {s.icon}
              </span>
              <h3 className="text-lg font-bold"><Tr en={s.title.en} si={s.title.si} /></h3>
              <p className="text-sm flex-1" style={{ color: "var(--muted)" }}><Tr en={s.text.en} si={s.text.si} /></p>
              <span className="text-sm font-semibold" style={{ color: "var(--primary)" }}><Tr en="Open →" si="විවෘත කරන්න →" /></span>
            </Link>
          ))}
        </div>
      </section>

      {/* Pattern preview */}
      <section className="card3d p-6 sm:p-8 space-y-4">
        <div>
          <div className="eyebrow"><Tr en="How every lesson works" si="සෑම පාඩමක්ම ක්‍රියා කරන ආකාරය" /></div>
          <h2 className="section-title mt-1"><Tr en="One sentence → every pattern" si="එක් වාක්‍යයක් → සියලු රටා" /></h2>
        </div>
        <div className="scroll-x">
          <table className="pt min-w-[680px]">
            <thead>
              <tr>
                <th></th>
                <th><Tr en="Positive" si="ධනාත්මක" /></th>
                <th><Tr en="Positive Question" si="ප්‍රශ්න" /></th>
                <th><Tr en="Negative" si="නිෂේධ" /></th>
                <th><Tr en="Negative Question" si="නිෂේධ ප්‍රශ්න" /></th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>He<div className="si text-xs font-normal" style={{ color: "var(--muted)" }}>ඔහු</div></td>
                {[
                  ["He eats rice every day.", "ඔහු දිනපතා බත් කනවා."],
                  ["Does he eat rice every day?", "ඔහු දිනපතා බත් කනවාද?"],
                  ["He doesn't eat rice every day.", "ඔහු දිනපතා බත් කන්නේ නැහැ."],
                  ["Doesn't he eat rice every day?", "ඔහු දිනපතා බත් කන්නේ නැද්ද?"],
                ].map(([en, si]) => (
                  <td key={en}>
                    {en}
                    <div className="si text-sm mt-1" style={{ color: "var(--si)" }}>{si}</div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Steps */}
      <section className="grid md:grid-cols-3 gap-5">
        {steps.map((s) => (
          <div key={s.n} className="card3d p-6 space-y-2">
            <span className="grid place-items-center w-10 h-10 rounded-xl font-extrabold text-white" style={{ background: "var(--primary)", boxShadow: "0 3px 0 var(--primary-ledge)" }}>
              {s.n}
            </span>
            <h3 className="font-bold text-lg"><Tr en={s.en} si={s.si} /></h3>
            <p className="text-sm" style={{ color: "var(--muted)" }}><Tr en={s.ten} si={s.tsi} /></p>
          </div>
        ))}
      </section>
    </div>
  );
}
