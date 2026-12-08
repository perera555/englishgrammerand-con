import SpeakButton from "./SpeakButton";

export type FormRow = { pronoun: string; pronounSi?: string; cells: { en: string; si: string }[] };

export const FORM_HEAD = ["Positive", "Positive Question", "Negative", "Negative Question"];

/** Pronoun | Positive | Positive Question | Negative | Negative Question — Sinhala under every sentence */
export default function FormTable({ rows, first = "Pronoun", speak = true }: { rows: FormRow[]; first?: string; speak?: boolean }) {
  return (
    <div className="scroll-x">
      <table className="pt min-w-[860px]">
        <thead>
          <tr>
            <th>{first}</th>
            {FORM_HEAD.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.pronoun}>
              <td>
                {r.pronoun}
                {r.pronounSi && <div className="si text-xs font-normal" style={{ color: "var(--muted)" }}>{r.pronounSi}</div>}
              </td>
              {r.cells.map((c, i) => (
                <td key={i}>
                  <div className="flex items-start gap-1">
                    <span className="flex-1">{c.en}</span>
                    {speak && <SpeakButton text={c.en} />}
                  </div>
                  <div className="si text-sm mt-1" style={{ color: "#fcd34d" }}>{c.si}</div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
