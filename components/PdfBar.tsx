"use client";

import { useState } from "react";
import { TENSES } from "@/lib/verbs/engine";
import Tr from "./Tr";

/** Download / print links shown on grammar pages */
export default function PdfBar({ kind }: { kind: "grammar" | "be" | "verbs" | "idioms" | "phrases" }) {
  const [tense, setTense] = useState("ps");
  const print = <Tr en="Print / Save as PDF" si="මුද්‍රණය / PDF ලෙස සුරකින්න" />;
  return (
    <div className="card3d p-4 sm:p-5 flex flex-wrap items-center gap-3 no-print">
      <span className="text-2xl w-11 h-11 grid place-items-center rounded-xl" style={{ background: "var(--gold-soft)" }} aria-hidden>🖨️</span>
      <div className="font-bold mr-2">
        <Tr en="PDF & Print" si="PDF සහ මුද්‍රණය" />
      </div>
      <a className="btn3d sm" href="/grammar/print/all" target="_blank">
        📚 <Tr en="All-in-one PDF" si="සියල්ල එක PDF එකක" />
      </a>
      {kind === "grammar" && (
        <>
          <a className="btn3d gold sm" href="/pdf/english-master-grammar-guide.pdf" download>
            ⬇ <Tr en="Grammar Guide PDF" si="ව්‍යාකරණ මාර්ගෝපදේශය PDF" />
          </a>
          <a className="btn3d ghost sm" href="/grammar/print" target="_blank">
            <Tr en="Print grammar guide" si="ව්‍යාකරණ මාර්ගෝපදේශය මුද්‍රණය" />
          </a>
          <a className="btn3d ghost sm" href="/grammar/print/be/present" target="_blank">
            <Tr en="Print Verb Be tables" si="Verb Be වගු මුද්‍රණය" />
          </a>
          <a className="btn3d ghost sm" href="/grammar/print/verbs/ps" target="_blank">
            <Tr en="Print verb tables" si="ක්‍රියා පද වගු මුද්‍රණය" />
          </a>
        </>
      )}
      {kind === "be" && (
        <a className="btn3d gold sm" href="/grammar/print/be/present" target="_blank">{print}</a>
      )}
      {(kind === "verbs" || kind === "idioms" || kind === "phrases") && (
        <>
          <select className="input max-w-[240px] py-2" value={tense} onChange={(e) => setTense(e.target.value)} aria-label="Tense">
            {TENSES.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
          <a className="btn3d gold sm" href={`/grammar/print/${kind}/${tense}`} target="_blank">{print}</a>
        </>
      )}
      <span className="text-xs w-full" style={{ color: "var(--muted)" }}>
        <Tr
          en="Opens a printable page in parts of 100. In the print window choose “Save as PDF” to download."
          si="100 බැගින් කොටස් ලෙස මුද්‍රණය කළ හැකි පිටුවක් විවෘත වේ. බාගැනීමට මුද්‍රණ කවුළුවේ “Save as PDF” තෝරන්න."
        />
      </span>
    </div>
  );
}
