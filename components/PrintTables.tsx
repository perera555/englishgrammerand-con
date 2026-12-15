import type { FormRow } from "./FormTable";
import { FORM_HEAD } from "./FormTable";

const cell: React.CSSProperties = { border: "1px solid #cfcfcf", padding: "4px 6px", verticalAlign: "top" };

/** White, print-friendly version of the pronoun × form table */
export function PrintFormTable({ rows, first = "Pronoun", head = FORM_HEAD }: { rows: FormRow[]; first?: string; head?: string[] }) {
  return (
    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11, lineHeight: 1.35 }}>
      <thead>
        <tr style={{ background: "#efeaff" }}>
          <th style={{ ...cell, width: 64, textAlign: "left" }}>{first}</th>
          {head.map((h) => (
            <th key={h} style={{ ...cell, textAlign: "left" }}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.pronoun} style={{ breakInside: "avoid" }}>
            <td style={{ ...cell, fontWeight: 700 }}>
              {r.pronoun}
              {r.pronounSi && <div className="si" style={{ fontWeight: 400, color: "#777", fontSize: 10 }}>{r.pronounSi}</div>}
            </td>
            {r.cells.map((c, i) => (
              <td key={i} style={cell}>
                <div>{c.en}</div>
                <div className="si" style={{ color: "#8a5a00" }}>{c.si}</div>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function PrintCover({ icon, title, subtitle, si, lines = [] }: { icon: string; title: string; subtitle: string; si: string; lines?: string[] }) {
  return (
    <section className="print-page" style={{ minHeight: "90vh", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center", gap: 14 }}>
      <div style={{ width: 120, height: 120, borderRadius: 28, background: "linear-gradient(135deg,#7c5cff,#22d3ee)", display: "grid", placeItems: "center", color: "#fff", fontSize: 54 }}>{icon}</div>
      <h1 style={{ fontSize: 40, fontWeight: 800, margin: 0 }}>English Master</h1>
      <h2 style={{ fontSize: 28, margin: 0 }}>{title}</h2>
      <p style={{ fontSize: 16, margin: 0 }}>{subtitle}</p>
      <p className="si" style={{ fontSize: 16, color: "#8a5a00", margin: 0 }}>{si}</p>
      {lines.map((l) => (
        <p key={l} style={{ fontSize: 13, color: "#555", margin: 0 }}>{l}</p>
      ))}
    </section>
  );
}

export const paper: React.CSSProperties = { background: "#fff", color: "#111", borderRadius: 16, padding: 32 };
