"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { VERBS, IDIOM_LIST, PHRASE_LIST } from "@/lib/verbs";
import { buildSentences, FORMS, PRONOUNS, TENSES, type TenseId } from "@/lib/verbs/engine";
import { BE_LIST, buildBe, label } from "@/lib/be";
import type { FormRow } from "./FormTable";
import { PrintCover, PrintFormTable, paper } from "./PrintTables";
import PrintButton from "./PrintButton";

export type PrintKind = "be" | "verbs" | "idioms" | "phrases";

const KIND = {
  be: { icon: "🙂", title: "Verb To Be (am / is / are)", si: "'වීම' ක්‍රියාව" },
  verbs: { icon: "⚡", title: "Verbs", si: "ක්‍රියා පද" },
  idioms: { icon: "💡", title: "Idioms", si: "වාග් ප්‍රයෝග" },
  phrases: { icon: "💬", title: "Phrases", si: "වාක්‍ය ඛණ්ඩ" },
};

/** Every item of a list as a 7-pronoun × 4-form table, ready to print / save as PDF. */
export default function PatternPrint({ kind, tense }: { kind: PrintKind; tense: string }) {
  const T = TENSES.find((t) => t.id === tense);
  const sections = useMemo(() => {
    if (kind === "be")
      return BE_LIST.map((b) => ({ title: `be ${label(b.en)}`, si: label(b.si), note: "", rows: buildBe(b) }));
    const list = kind === "verbs" ? VERBS : kind === "idioms" ? IDIOM_LIST : PHRASE_LIST;
    return list.map((v) => {
      const s = buildSentences(v, tense as TenseId);
      const rows: FormRow[] = PRONOUNS.map((p) => ({
        pronoun: p.en,
        pronounSi: p.si,
        cells: FORMS.map((f) => s.find((x) => x.pronoun === p.en && x.form === f)!),
      }));
      return { title: v.en, si: v.si, note: v.ov.m ?? "", rows };
    });
  }, [kind, tense]);

  const [part, setPart] = useState(0);
  useEffect(() => {
    const p = Number(new URLSearchParams(window.location.search).get("part"));
    if (p > 0) setPart(p - 1);
  }, []);
  const PART = 100;
  const parts = Math.ceil(sections.length / PART);
  const shown = sections.slice(part * PART, part * PART + PART);
  const K = KIND[kind];
  const sub = kind === "be" ? "Present: am / is / are" : `${T?.name ?? ""} · ${T?.formula ?? ""}`;
  return (
    <div className="print-root" style={paper}>
      <div className="no-print space-y-3 mb-4" style={{ background: "#f4f1ff", borderRadius: 12, padding: 12 }}>
        <div className="flex flex-wrap items-center gap-2">
          <b>{K.title} — choose part:</b>
          {Array.from({ length: parts }, (_, i) => (
            <button
              key={i}
              onClick={() => { setPart(i); history.replaceState(null, "", `?part=${i + 1}`); }}
              style={{ padding: "4px 10px", borderRadius: 8, border: "1px solid #c4b5fd", background: part === i ? "#7c5cff" : "#fff", color: part === i ? "#fff" : "#111" }}
            >
              {i * PART + 1}–{Math.min(sections.length, (i + 1) * PART)}
            </button>
          ))}
        </div>
        {kind !== "be" && (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <b>Tense:</b>
            {TENSES.map((x) => (
              <Link key={x.id} href={`/grammar/print/${kind}/${x.id}?part=${part + 1}`} style={{ padding: "2px 8px", borderRadius: 8, border: "1px solid #ddd", background: x.id === tense ? "#22d3ee" : "#fff", color: "#111" }}>
                {x.name}
              </Link>
            ))}
          </div>
        )}
        <div className="flex items-center gap-3">
          <PrintButton />
          <span className="text-sm" style={{ color: "#555" }}>Tip: in the print window choose “Save as PDF”.</span>
        </div>
      </div>
      <PrintCover
        icon={K.icon}
        title={`${sections.length} ${K.title} · Part ${part + 1} of ${parts}`}
        subtitle={sub}
        si={`${K.si}${kind === "be" ? "" : " — " + (T?.si ?? "")}`}
        lines={[
          "I · We · You · He · She · It · They",
          "Positive · Positive Question · Negative · Negative Question",
          `No. ${part * PART + 1}–${part * PART + shown.length} · ${shown.length * 28} sentences — සිංහල තේරුම් සමඟ`,
        ]}
      />
      {shown.map((s, i) => (
        <section key={s.title} style={{ breakInside: "avoid", marginBottom: 16 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, margin: "6px 0 4px" }}>
            {part * PART + i + 1}. {s.title} <span className="si" style={{ color: "#8a5a00", fontWeight: 400 }}>· {s.si}</span>
            {s.note && <span style={{ fontWeight: 400, color: "#666", fontSize: 12 }}> — {s.note}</span>}
          </h3>
          <PrintFormTable rows={s.rows} />
        </section>
      ))}
    </div>
  );
}
