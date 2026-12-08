import PrintButton from "@/components/PrintButton";
import { PrintCover, PrintFormTable, paper } from "@/components/PrintTables";
import type { FormRow } from "@/components/FormTable";
import { TOPICS } from "@/lib/grammar";
import { VERBS } from "@/lib/verbs";
import { buildSentences, FORMS, PRONOUNS, TENSES, type TenseId } from "@/lib/verbs/engine";

export const metadata = { title: "Grammar Guide (Print) – English Master 3D" };

const eat = VERBS.find((v) => v.en === "eat") ?? VERBS[0];

function tenseRows(id: TenseId): FormRow[] {
  const s = buildSentences(eat, id);
  return PRONOUNS.map((p) => ({
    pronoun: p.en,
    pronounSi: p.si,
    cells: FORMS.map((f) => s.find((x) => x.pronoun === p.en && x.form === f)!),
  }));
}

const cell: React.CSSProperties = { border: "1px solid #cfcfcf", padding: "4px 6px" };

export default function GrammarPrint() {
  return (
    <div className="print-root" style={paper}>
      <div className="no-print flex justify-end mb-4">
        <PrintButton />
      </div>
      <PrintCover
        icon="📘"
        title="Complete Grammar Guide"
        subtitle={`${TOPICS.length} topics · all tenses · I, we, you, he, she, it, they`}
        si="සම්පූර්ණ ඉංග්‍රීසි ව්‍යාකරණ — සිංහල තේරුම් සමඟ"
      />
      <section className="print-page">
        <h2 style={{ fontSize: 24, fontWeight: 800 }}>Contents · පටුන</h2>
        <ol style={{ columns: 2, gap: 32, fontSize: 14, lineHeight: 1.8 }}>
          {TOPICS.map((t) => (
            <li key={t.id}>{t.title} — <span className="si" style={{ color: "#8a5a00" }}>{t.si}</span></li>
          ))}
        </ol>
      </section>

      {TOPICS.map((t, i) => (
        <section key={t.id} style={{ marginBottom: 28, paddingTop: 8, borderTop: "2px solid #eee" }}>
          <h2 style={{ fontSize: 22, fontWeight: 800, margin: "8px 0 0" }}>{i + 1}. {t.title}</h2>
          <div className="si" style={{ color: "#8a5a00", fontSize: 16 }}>{t.si}</div>
          <p style={{ margin: "8px 0 2px" }}>{t.explain}</p>
          <p className="si" style={{ margin: "0 0 8px", color: "#444" }}>{t.explainSi}</p>
          {t.formula && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
              {t.formula.map((f) => (
                <code key={f} style={{ background: "#eefbfd", border: "1px solid #b6eef7", borderRadius: 6, padding: "2px 8px", fontSize: 12 }}>{f}</code>
              ))}
            </div>
          )}
          {t.forms && <PrintFormTable rows={t.forms.rows} first={t.forms.first ?? "Pronoun"} />}
          {t.table && (
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
              <thead>
                <tr style={{ background: "#efeaff" }}>{t.table.head.map((h) => <th key={h} style={{ ...cell, textAlign: "left" }}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {t.table.rows.map((r) => (
                  <tr key={r[0]}>{r.map((c, j) => <td key={j} className={j === r.length - 1 ? "si" : ""} style={cell}>{c}</td>)}</tr>
                ))}
              </tbody>
            </table>
          )}
          {t.tenses?.map((id) => {
            const T = TENSES.find((x) => x.id === id)!;
            return (
              <div key={id} style={{ breakInside: "avoid", margin: "12px 0" }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, margin: "4px 0" }}>
                  {T.name} <span className="si" style={{ color: "#8a5a00", fontWeight: 400 }}>· {T.si}</span>
                  <code style={{ fontSize: 11, marginLeft: 8, color: "#0e7490" }}>{T.formula}</code>
                </h3>
                <PrintFormTable rows={tenseRows(id)} />
              </div>
            );
          })}
          <h3 style={{ fontSize: 14, fontWeight: 700, margin: "10px 0 4px" }}>Examples · උදාහරණ</h3>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13 }}>
            {t.examples.map(([en, si]) => (
              <li key={en} style={{ marginBottom: 4 }}>
                {en} <span className="si" style={{ color: "#8a5a00" }}>— {si}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
