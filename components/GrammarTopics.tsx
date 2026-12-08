"use client";

import { useState } from "react";
import Link from "next/link";
import type { Topic } from "@/lib/grammar";
import type { Verb } from "@/lib/verbs/engine";
import PatternTable from "./PatternTable";
import SpeakButton from "./SpeakButton";
import FormTable from "./FormTable";
import Tr from "./Tr";
import { useT } from "@/lib/prefs";

export default function GrammarTopics({ topics, verbs }: { topics: Topic[]; verbs: Verb[] }) {
  const t = useT();
  const [open, setOpen] = useState<string>(topics[0].id);
  const [verbName, setVerbName] = useState("eat");
  const verb = verbs.find((v) => v.en === verbName) ?? verbs[0];
  const index = topics.findIndex((x) => x.id === open);
  const topic = topics[index];

  const go = (id: string) => {
    setOpen(id);
    document.getElementById("topic")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="grid lg:grid-cols-[280px_1fr] gap-6 items-start">
      {/* Topic list: dropdown on phones, sidebar on desktop */}
      <label className="lg:hidden block">
        <span className="text-sm font-semibold"><Tr en="Topic" si="මාතෘකාව" /></span>
        <select className="input mt-1" value={open} onChange={(e) => setOpen(e.target.value)}>
          {topics.map((x, i) => (
            <option key={x.id} value={x.id}>
              {i + 1}. {t(x.title, x.si)}
            </option>
          ))}
        </select>
      </label>
      <aside className="card3d side-sticky p-2 hidden lg:block self-start max-h-[calc(100vh-8rem)] overflow-y-auto">
        {topics.map((x, i) => (
          <button
            key={x.id}
            onClick={() => go(x.id)}
            className="w-full text-left rounded-xl px-3 py-2 text-sm transition flex gap-2"
            style={{
              background: open === x.id ? "var(--primary)" : "transparent",
              color: open === x.id ? "#fff" : "inherit",
              boxShadow: open === x.id ? "0 3px 0 var(--primary-ledge)" : "none",
            }}
            aria-current={open === x.id}
          >
            <span className="opacity-60 w-6 shrink-0">{i + 1}.</span>
            <span><Tr en={x.title} si={x.si} /></span>
          </button>
        ))}
      </aside>

      <article id="topic" key={topic.id} className="card3d p-6 sm:p-8 space-y-6 scroll-mt-24 min-w-0">
        <header className="space-y-1">
          <div className="eyebrow">
            <Tr en={`Topic ${index + 1} of ${topics.length}`} si={`මාතෘකාව ${index + 1} / ${topics.length}`} />
          </div>
          <h2 className="title-3d text-3xl">
            <Tr en={topic.title} si={topic.si} />
          </h2>
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            <Tr en={<span className="si">{topic.si}</span>} si={topic.title} />
          </p>
        </header>

        <div className="space-y-2">
          <p className="text-lg leading-relaxed">
            <Tr en={topic.explain} si={topic.explainSi} />
          </p>
          <p className="text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
            <Tr en={<span className="si">{topic.explainSi}</span>} si={topic.explain} />
          </p>
        </div>

        {topic.formula && (
          <div className="flex flex-wrap gap-2">
            {topic.formula.map((f) => (
              <code key={f} className="chip" style={{ background: "var(--accent-soft)", color: "var(--accent)" }}>{f}</code>
            ))}
          </div>
        )}

        {topic.table && (
          <div className="scroll-x">
            <table className="pt min-w-[760px]">
              <thead>
                <tr>{topic.table.head.map((h) => <th key={h}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {topic.table.rows.map((r) => (
                  <tr key={r[0]}>
                    {r.map((c, i) => (
                      <td key={i} className={i === r.length - 1 ? "si" : ""} style={i === r.length - 1 ? { color: "var(--si)" } : undefined}>{c}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {topic.forms && <FormTable rows={topic.forms.rows} first={topic.forms.first ?? "Pronoun"} />}
        {topic.id === "be" && (
          <Link href="/grammar/be" className="btn3d">
            <Tr en={`See all 1000+ "be" tables →`} si={`"be" වගු 1000+ සියල්ල බලන්න →`} />
          </Link>
        )}

        {topic.tenses && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold"><Tr en="Practise with any verb:" si="ඕනෑම ක්‍රියා පදයකින් පුහුණු වන්න:" /></span>
              <input
                className="input max-w-xs"
                list="verb-list"
                value={verbName}
                onChange={(e) => setVerbName(e.target.value)}
                placeholder={t("type a verb…", "ක්‍රියා පදයක් ලියන්න…")}
              />
              <datalist id="verb-list">
                {verbs.map((v) => (
                  <option key={v.en} value={v.en}>{v.si}</option>
                ))}
              </datalist>
              <span className="si" style={{ color: "var(--si)" }}>{verb.si}</span>
            </div>
            <PatternTable key={topic.id} verb={verb} tenses={topic.tenses} />
          </div>
        )}

        <div>
          <h3 className="font-bold mb-2"><Tr en="Examples" si="උදාහරණ" /></h3>
          <ul className="space-y-2">
            {topic.examples.map(([en, si]) => (
              <li key={en} className="flex gap-3 items-start rounded-xl p-3" style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}>
                <SpeakButton text={en} />
                <div>
                  <div>{en}</div>
                  <div className="si text-sm" style={{ color: "var(--si)" }}>{si}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex justify-between gap-2 pt-2 no-print">
          <button className="btn3d ghost sm" disabled={index === 0} onClick={() => go(topics[index - 1].id)}>
            ← <Tr en="Previous topic" si="පෙර මාතෘකාව" />
          </button>
          <button className="btn3d sm" disabled={index === topics.length - 1} onClick={() => go(topics[index + 1].id)}>
            <Tr en="Next topic" si="ඊළඟ මාතෘකාව" /> →
          </button>
        </div>
      </article>
    </div>
  );
}
