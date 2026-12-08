"use client";

import { useState } from "react";
import type { Topic } from "@/lib/grammar";
import type { Verb } from "@/lib/verbs/engine";
import PatternTable from "./PatternTable";
import SpeakButton from "./SpeakButton";
import FormTable from "./FormTable";
import Link from "next/link";

export default function GrammarTopics({ topics, verbs }: { topics: Topic[]; verbs: Verb[] }) {
  const [open, setOpen] = useState<string>(topics[0].id);
  const [verbName, setVerbName] = useState("eat");
  const verb = verbs.find((v) => v.en === verbName) ?? verbs[0];

  return (
    <div className="grid lg:grid-cols-[260px_1fr] gap-6">
      <aside className="card3d p-3 h-max lg:sticky lg:top-20 space-y-1">
        {topics.map((t, i) => (
          <button
            key={t.id}
            onClick={() => setOpen(t.id)}
            className="w-full text-left rounded-xl px-3 py-2 text-sm transition"
            style={{
              background: open === t.id ? "linear-gradient(180deg,#8f74ff,#6a46ff)" : "transparent",
              boxShadow: open === t.id ? "0 4px 0 #4527c9" : "none",
            }}
          >
            <span className="opacity-60 mr-1">{i + 1}.</span> {t.title}
          </button>
        ))}
      </aside>

      {topics
        .filter((t) => t.id === open)
        .map((t) => (
          <article key={t.id} className="card3d p-6 space-y-5">
            <header>
              <h2 className="title-3d text-3xl">{t.title}</h2>
              <p className="si text-lg" style={{ color: "#fcd34d" }}>{t.si}</p>
            </header>
            <p>{t.explain}</p>
            <p className="si" style={{ color: "#c7d2fe" }}>{t.explainSi}</p>
            {t.formula && (
              <div className="flex flex-wrap gap-2">
                {t.formula.map((f) => (
                  <code key={f} className="chip" style={{ background: "rgba(34,211,238,.12)", borderColor: "rgba(34,211,238,.4)", color: "#a5f3fc" }}>{f}</code>
                ))}
              </div>
            )}

            {t.table && (
              <div className="scroll-x">
                <table className="pt min-w-[860px]">
                  <thead>
                    <tr>{t.table.head.map((h) => <th key={h}>{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {t.table.rows.map((r) => (
                      <tr key={r[0]}>
                        {r.map((c, i) => (
                          <td key={i} className={i === r.length - 1 ? "si" : ""} style={i === r.length - 1 ? { color: "#fcd34d" } : undefined}>{c}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {t.forms && <FormTable rows={t.forms.rows} first={t.forms.first ?? "Pronoun"} />}
            {t.id === "be" && (
              <Link href="/grammar/be" className="btn3d cyan">See all 1000+ "be" tables →</Link>
            )}

            {t.tenses && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">Practise with any verb:</span>
                  <input
                    className="input max-w-xs"
                    list="verb-list"
                    value={verbName}
                    onChange={(e) => setVerbName(e.target.value)}
                    placeholder="type a verb…"
                  />
                  <datalist id="verb-list">
                    {verbs.map((v) => (
                      <option key={v.en} value={v.en}>{v.si}</option>
                    ))}
                  </datalist>
                  <span className="si" style={{ color: "#fcd34d" }}>{verb.si}</span>
                </div>
                <PatternTable key={t.id} verb={verb} tenses={t.tenses} />
              </div>
            )}

            <div>
              <h3 className="font-bold mb-2">Examples · උදාහරණ</h3>
              <ul className="space-y-2">
                {t.examples.map(([en, si]) => (
                  <li key={en} className="flex gap-2 items-start rounded-xl p-3" style={{ background: "rgba(255,255,255,.05)" }}>
                    <SpeakButton text={en} />
                    <div>
                      <div>{en}</div>
                      <div className="si text-sm" style={{ color: "#fcd34d" }}>{si}</div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
    </div>
  );
}
