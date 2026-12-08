"use client";

import { useState } from "react";
import { TENSES } from "@/lib/verbs/engine";

/** Download / print links shown at the top of grammar pages */
export default function PdfBar({ kind }: { kind: "grammar" | "be" | "verbs" | "idioms" | "phrases" }) {
  const [tense, setTense] = useState("ps");
  return (
    <div className="card3d p-4 flex flex-wrap items-center gap-3 no-print">
      <span className="text-2xl">🖨️</span>
      <div className="font-bold">
        PDF &amp; Print <span className="si text-sm font-normal" style={{ color: "var(--muted)" }}>· මුද්‍රණය / PDF</span>
      </div>
      {kind === "grammar" && (
        <>
          <a className="btn3d gold sm" href="/pdf/english-master-grammar-guide.pdf" download>⬇ Grammar Guide PDF</a>
          <a className="btn3d ghost sm" href="/grammar/print" target="_blank">Print Grammar Guide</a>
          <a className="btn3d ghost sm" href="/grammar/print/be/present" target="_blank">Print Verb Be tables</a>
          <a className="btn3d ghost sm" href="/grammar/print/verbs/ps" target="_blank">Print Verb tables</a>
        </>
      )}
      {kind === "be" && <a className="btn3d gold sm" href="/grammar/print/be/present" target="_blank">Print / Save as PDF</a>}
      {(kind === "verbs" || kind === "idioms" || kind === "phrases") && (
        <>
          <select className="input max-w-[240px] py-2" value={tense} onChange={(e) => setTense(e.target.value)}>
            {TENSES.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
          <a className="btn3d gold sm" href={`/grammar/print/${kind}/${tense}`} target="_blank">Print / Save as PDF</a>
        </>
      )}
      <span className="text-xs w-full" style={{ color: "var(--muted)" }}>
        Opens a white printable page in parts of 100. In the print window choose “Save as PDF” to download.
      </span>
    </div>
  );
}
