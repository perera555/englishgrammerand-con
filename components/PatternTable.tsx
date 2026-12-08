"use client";

import { useMemo, useState } from "react";
import { buildSentences, FORMS, PRONOUNS, TENSES, type TenseId, type Verb } from "@/lib/verbs/engine";
import SpeakButton from "./SpeakButton";
import FormTable from "./FormTable";
import Tr from "./Tr";

export default function PatternTable({ verb, tenses }: { verb: Verb; tenses?: TenseId[] }) {
  const list = TENSES.filter((t) => !tenses || tenses.includes(t.id));
  const [tense, setTense] = useState<TenseId>(list[0].id);
  const [view, setView] = useState<"grid" | "list">("grid");
  const rows = useMemo(() => buildSentences(verb, tense), [verb, tense]);
  const T = TENSES.find((t) => t.id === tense)!;
  const groups = Array.from(new Set(list.map((t) => t.group)));

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        {groups.map((g) => (
          <div key={g} className="flex flex-wrap items-center gap-2">
            <span className="text-xs w-16" style={{ color: "var(--muted)" }}>{g}</span>
            {list
              .filter((t) => t.group === g)
              .map((t) => (
                <button key={t.id} className={`chip ${tense === t.id ? "on" : ""}`} onClick={() => setTense(t.id)}>
                  {t.name}
                </button>
              ))}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <div className="font-bold">{T.name} <span className="si font-normal" style={{ color: "var(--muted)" }}>· {T.si}</span></div>
          <code className="text-xs" style={{ color: "var(--accent)" }}>{T.formula}</code>
        </div>
        <div className="ml-auto flex gap-2">
          <button className={`chip ${view === "grid" ? "on" : ""}`} onClick={() => setView("grid")}><Tr en="Table" si="වගුව" /></button>
          <button className={`chip ${view === "list" ? "on" : ""}`} onClick={() => setView("list")}><Tr en="List" si="ලැයිස්තුව" /></button>
        </div>
      </div>

      {view === "grid" ? (
        <FormTable
          rows={PRONOUNS.map((p) => ({
            pronoun: p.en,
            pronounSi: p.si,
            cells: FORMS.map((f) => rows.find((r) => r.pronoun === p.en && r.form === f)!),
          }))}
        />
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {FORMS.map((f) => (
            <div key={f} className="card3d p-4">
              <div className="font-bold mb-2" style={{ color: "var(--primary)" }}>{f}</div>
              <ul className="space-y-2">
                {rows
                  .filter((r) => r.form === f)
                  .map((r) => (
                    <li key={r.pronoun} className="flex gap-2">
                      <SpeakButton text={r.en} />
                      <div>
                        <div>{r.en}</div>
                        <div className="si text-sm" style={{ color: "var(--si)" }}>{r.si}</div>
                      </div>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
