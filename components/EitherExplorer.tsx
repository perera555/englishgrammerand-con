"use client";

import { useMemo, useState } from "react";
import type { Verb } from "@/lib/verbs/engine";
import { buildEither, buildNeither, HEADS } from "@/lib/either";
import { buildIf, buildUsed, buildWould, IF_HEAD, IF_HEAD_SI, USED, WOULD, type UsedId, type WouldId } from "@/lib/ifwould";
import FormTable, { type FormRow } from "./FormTable";
import SpeakButton from "./SpeakButton";
import Tr from "./Tr";
import { useT } from "@/lib/prefs";

const PAGE = 10;

export type PatternKind = "either" | "neither" | "if" | "would" | "used";

type Table = { rows: FormRow[]; head?: string[]; headSi?: string[]; label?: string };

/** the tables of one verb in one section, with headings */
/** which = "all" → would / used to show all 4 patterns; a number → that pattern only; "mix" → pattern i % 4 */
export function patternTables(kind: PatternKind, v: Verb, i: number, which: "all" | "mix" | number = "all"): { tag?: string; tables: Table[] } {
  if (kind === "either" || kind === "neither") {
    const groups = kind === "either" ? buildEither(v) : buildNeither(v, i);
    return { tables: groups.map((rows, g) => ({ rows, head: HEADS[g].en, headSi: HEADS[g].si })) };
  }
  if (kind === "if") return { tables: [{ rows: buildIf(v, i), head: IF_HEAD, headSi: IF_HEAD_SI }] };
  const pats = kind === "would" ? WOULD : USED;
  const pick = which === "all" ? pats : which === "mix" ? [pats[i % 4]] : [pats[which]];
  return {
    tables: pick.map((p) => ({ label: `${p.name} · ${p.si}`, rows: kind === "would" ? buildWould(v, p.id as WouldId) : buildUsed(v, p.id as UsedId) })),
  };
}

export const SENTENCES_PER: Record<PatternKind, number> = { either: 84, neither: 84, if: 28, would: 112, used: 112 };

/** Either / Neither / If / Would / Used to tables: 7 pronouns, Sinhala in every cell */
export default function EitherExplorer({ items, kind }: { items: Verb[]; kind: PatternKind }) {
  const t = useT();
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);
  const [only, setOnly] = useState(-1); // would / used to: show one pattern only

  const patterns = kind === "would" ? WOULD : kind === "used" ? USED : null;

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return items
      .map((v, i) => ({ v, i }))
      .filter(({ v }) => (!s || v.en.toLowerCase().includes(s) || (v.ov.o ?? "").toLowerCase().includes(s) || v.si.includes(q.trim())));
  }, [items, q]);
  const per = patterns && only >= 0 ? 28 : SENTENCES_PER[kind];
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const shown = filtered.slice(page * PAGE, page * PAGE + PAGE);

  const go = (p: number) => {
    setPage(Math.min(pages - 1, Math.max(0, p)));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const pager = () =>
    pages > 1 ? (
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button className="btn3d sm ghost" disabled={page === 0} onClick={() => go(page - 1)}>← <Tr en="Prev" si="පෙර" /></button>
        <span className="text-sm inline-flex items-center gap-2 whitespace-nowrap">
          <Tr en="Page" si="පිටුව" />{" "}
          <input className="input inline-block text-center py-1" style={{ width: 80 }} type="number" min={1} max={pages} value={page + 1} onChange={(e) => e.target.value && go(Number(e.target.value) - 1)} /> / {pages}
        </span>
        <button className="btn3d sm ghost" disabled={page >= pages - 1} onClick={() => go(page + 1)}><Tr en="Next" si="ඊළඟ" /> →</button>
      </div>
    ) : null;

  return (
    <div className="space-y-6">
      <div className="card3d p-4 space-y-3">
        <input
          className="input"
          placeholder={t(`Search ${items.length} verbs in English or Sinhala… (e.g. eat / කනවා)`, `ක්‍රියා පද ${items.length} න් සොයන්න… (උදා. eat / කනවා)`)}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(0);
          }}
        />
        {patterns && (
          <div className="flex flex-wrap gap-2">
            <button className={`btn3d sm ${only < 0 ? "" : "ghost"}`} onClick={() => { setOnly(-1); setPage(0); }}><Tr en="All 4 patterns" si="රටා 4 ම" /></button>
            {patterns.map((p, k) => (
              <button key={p.id} className={`btn3d sm ${only === k ? "" : "ghost"}`} onClick={() => { setOnly(k); setPage(0); }}>{p.name}</button>
            ))}
          </div>
        )}
        <div className="text-xs" style={{ color: "var(--muted)" }}>
          <Tr en={`${filtered.length} found · ${(filtered.length * per).toLocaleString()} sentences`} si={`${filtered.length} ක් හමු විය · වාක්‍ය ${(filtered.length * per).toLocaleString()}`} />
        </div>
        {pager()}
      </div>

      {shown.map(({ v, i }) => {
        const [oEn] = (v.ov.o ?? "").split("/");
        const title = oEn ? `${v.en} ${oEn.replace(/\byour\b/g, "…").replace(/\byourself\b/g, "…self")}` : v.en;
        const { tag, tables } = patternTables(kind, v, i, only < 0 ? "all" : only);
        return (
          <section key={v.en} className="card3d p-5 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="chip">#{i + 1}</span>
              <h2 className="title-3d text-2xl">{title}</h2>
              <SpeakButton text={title} />
              <span className="si text-lg" style={{ color: "var(--si)" }}>{v.si}</span>
              {tag && <span className="chip">{tag}</span>}
            </div>
            {tables.map((tb, k) => (
              <div key={k} className="space-y-2">
                {tb.label && (
                  <div className="flex items-baseline gap-2">
                    <span className="chip">{k + 1}</span>
                    <b>{tb.label}</b>
                  </div>
                )}
                <FormTable rows={tb.rows} head={tb.head} headSi={tb.headSi} />
              </div>
            ))}
          </section>
        );
      })}
      {!shown.length && <div className="card3d p-6 text-center"><Tr en="Nothing found." si="කිසිවක් හමු නොවීය." /></div>}
      {pager()}
    </div>
  );
}
