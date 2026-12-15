"use client";

import { useEffect, useMemo, useState } from "react";
import { TOPICS } from "@/lib/grammar";
import { VERBS, IDIOM_LIST, PHRASE_LIST } from "@/lib/verbs";
import { TENSES, type TenseId, type Verb } from "@/lib/verbs/engine";
import { BE_LIST, BE_TENSES, buildBe, label, type BeItem } from "@/lib/be";
import { pickVerbs } from "@/lib/either";
import { IF_FORMULA, IF_HEAD, pickIfVerbs, USED, WOULD } from "@/lib/ifwould";
import GrammarGuidePrint, { tenseRows } from "./GrammarGuidePrint";
import { patternTables, type PatternKind } from "./EitherExplorer";
import { PrintCover, PrintFormTable, paper } from "./PrintTables";
import type { FormRow } from "./FormTable";

/**
 * All-in-one book of SENTENCE PATTERNS: every table is 7 pronouns with Sinhala in every cell.
 * URL: ?parts=grammar,be,… &tense=word|mix|all|ps… &limit=100
 *  word = word by word: each word through every tense (I am sad → I was sad → I have been sad …)
 *  mix  = each word in one tense, all tenses covered, grouped under a title per tense
 */
export type PartId = "grammar" | "tenses" | "be" | "either" | "neither" | "if" | "would" | "used" | "verbs" | "idioms" | "phrases";
export const PART_IDS: PartId[] = ["grammar", "tenses", "be", "either", "neither", "if", "would", "used", "verbs", "idioms", "phrases"];

const EITHER = pickVerbs(VERBS, "either");
const NEITHER = pickVerbs(VERBS, "neither");
const IFV = pickIfVerbs(VERBS);
const LISTS = { verbs: VERBS, idioms: IDIOM_LIST, phrases: PHRASE_LIST } as const;

type Mode = "word" | "mix" | TenseId;
const LIMITS = [25, 50, 100, 250, 0]; // 0 = all

/** A4 pages per part, measured from the printed book (tables per page differ by part) */
function partsInfo(mode: Mode, limit: number) {
  const s = (x: number) => x.toLocaleString();
  const cut = (n: number) => (mode === "word" && limit ? Math.min(limit, n) : n);
  const word = mode === "word";
  const beN = cut(BE_LIST.length);
  const beT = word ? beN * BE_TENSES.length : beN;
  const wN = cut(IFV.length);
  const wT = word ? wN * 4 : wN;
  const lists = (["verbs", "idioms", "phrases"] as const).map((k) => {
    const n = cut(LISTS[k].length);
    const t = word ? n * TENSES.length : n;
    return {
      id: k,
      title: k === "verbs" ? "Verbs" : k === "idioms" ? "Idioms" : "Phrases",
      si: k === "verbs" ? "ක්‍රියා පද" : k === "idioms" ? "වාග් ප්‍රයෝග" : "වාක්‍ය ඛණ්ඩ",
      pages: Math.ceil(t * 0.98),
      count: `${s(n)} ${word ? `× ${TENSES.length} tenses = ${s(t)} tables` : "tables"} · ${s(t * 28)} sentences`,
    };
  });
  return [
    { id: "grammar" as const, title: "Grammar patterns", si: "ව්‍යාකරණ රටා", pages: 27, count: `${TOPICS.length} topics` },
    { id: "tenses" as const, title: "All 18 tenses", si: "කාල 18 සියල්ල", pages: 19, count: `${TENSES.length} tables · ${TENSES.length * 28} sentences` },
    { id: "be" as const, title: "Verb To Be", si: "'වීම' ක්‍රියාව", pages: Math.ceil(beT / (word ? 1.32 : 1.77)), count: `${s(beN)} words ${word ? `× ${BE_TENSES.length} tenses = ${s(beT)} tables` : "· all 9 tenses covered"} · ${s(beT * 28)} sentences` },
    { id: "either" as const, title: "Either (all tenses)", si: "Either — සියලු කාල", pages: Math.ceil(EITHER.length * 3 * 1.0), count: `${EITHER.length} verbs × 12 tenses · ${s(EITHER.length * 84)} sentences` },
    { id: "neither" as const, title: "Neither (all tenses)", si: "Neither — සියලු කාල", pages: Math.ceil(NEITHER.length * 3 * 1.24), count: `${NEITHER.length} verbs × 12 tenses · ${s(NEITHER.length * 84)} sentences` },
    { id: "if" as const, title: "If — conditionals", si: "If — කොන්දේසි වාක්‍ය", pages: Math.ceil(IFV.length), count: `${s(IFV.length)} verbs × 4 conditionals · ${s(IFV.length * 28)} sentences` },
    { id: "would" as const, title: "Would", si: "Would", pages: Math.ceil(wT * 1.0), count: `${s(wN)} verbs ${word ? "× 4 patterns" : "· 4 patterns covered"} · ${s(wT * 28)} sentences` },
    { id: "used" as const, title: "Used to", si: "Used to", pages: Math.ceil(wT * 1.01), count: `${s(wN)} verbs ${word ? "× 4 patterns" : "· 4 patterns covered"} · ${s(wT * 28)} sentences` },
    ...lists,
  ];
}

const partStart: React.CSSProperties = { breakBefore: "page", paddingTop: 8 };
const si: React.CSSProperties = { color: "#8a5a00" };

function PartTitle({ n, title, sub }: { n: number; title: string; sub: string }) {
  return (
    <div style={{ borderBottom: "3px solid #7c5cff", marginBottom: 12, paddingBottom: 6 }}>
      <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: 1, color: "#7c5cff" }}>PART {n}</div>
      <h2 style={{ fontSize: 26, fontWeight: 800, margin: 0 }}>{title}</h2>
      <div className="si" style={{ ...si, fontSize: 15 }}>{sub}</div>
    </div>
  );
}

type Tbl = { rows: FormRow[]; head?: string[]; label?: string };
type Item = { title: string; si: string; tables: Tbl[] };
type Group = { key: string; name: string; si: string; formula: string; items: Item[] };

/** one word: its title, then each table (with the tense name when there are several) */
function ItemTables({ s, n }: { s: Item; n: number }) {
  return (
    <>
      {s.tables.map((t, k) => (
        <section key={k} style={{ breakInside: "avoid", marginBottom: 12 }}>
          {k === 0 && (
            <h3 style={{ fontSize: 15, fontWeight: 800, margin: "8px 0 4px", borderBottom: s.tables.length > 1 ? "2px solid #c4b5fd" : undefined }}>
              {n}. {s.title} <span className="si" style={{ ...si, fontWeight: 400 }}>· {s.si}</span>
            </h3>
          )}
          {t.label && (
            <div style={{ fontSize: 12.5, fontWeight: 700, margin: "4px 0 3px", color: "#5b3fd6" }}>
              {n}.{k + 1} {t.label}
            </div>
          )}
          <PrintFormTable rows={t.rows} head={t.head} />
        </section>
      ))}
    </>
  );
}

function Tables({ items }: { items: Item[] }) {
  return (
    <>
      {items.map((s, i) => (
        <ItemTables key={s.title + i} s={s} n={i + 1} />
      ))}
    </>
  );
}

/** a titled box per group (a tense, or a would / used-to pattern), its tables below */
function Groups({ groups }: { groups: Group[] }) {
  let k = 0;
  return (
    <>
      {groups.map((g) => (
        <div key={g.key} style={{ breakBefore: "page" }}>
          <div style={{ background: "#efeaff", borderLeft: "6px solid #7c5cff", borderRadius: 8, padding: "8px 12px", margin: "4px 0 10px" }}>
            <div style={{ fontSize: 20, fontWeight: 800 }}>
              {g.name} <span className="si" style={{ ...si, fontWeight: 400, fontSize: 16 }}>· {g.si}</span>
            </div>
            <code style={{ fontSize: 11.5, color: "#0e7490" }}>{g.formula}</code>
            <span style={{ fontSize: 11.5, color: "#666" }}> · {g.items.length} tables</span>
          </div>
          {g.items.map((s, i) => (
            <ItemTables key={s.title + i} s={s} n={++k} />
          ))}
        </div>
      ))}
    </>
  );
}

/** verbs / idioms / phrases: word by word (all 18 tenses each) or grouped by tense */
function verbList(list: Verb[], mode: Mode): { items?: Item[]; groups?: Group[] } {
  if (mode === "word")
    return { items: list.map((v) => ({ title: v.en, si: v.si, tables: TENSES.map((T) => ({ label: `${T.name} · ${T.si}`, rows: tenseRows(T.id as TenseId, v) })) })) };
  return {
    groups: TENSES.map((T, ti) => ({
      key: T.id,
      name: T.name,
      si: T.si,
      formula: T.formula,
      items: list.filter((_, i) => (mode === "mix" ? i % TENSES.length === ti : mode === T.id)).map((v) => ({ title: v.en, si: v.si, tables: [{ rows: tenseRows(T.id as TenseId, v) }] })),
    })).filter((g) => g.items.length),
  };
}

/** Verb Be: word by word (I am sad → I was sad → …), or each word in one tense grouped by tense */
function beList(list: BeItem[], mode: Mode): { items?: Item[]; groups?: Group[] } {
  const title = (b: BeItem) => `be ${label(b.en)}`;
  if (mode === "word") return { items: list.map((b) => ({ title: title(b), si: label(b.si), tables: BE_TENSES.map((T) => ({ label: `${T.name} · ${T.si} — ${T.formula}`, rows: buildBe(b, T.id) })) })) };
  const one = BE_TENSES.find((T) => T.id === mode);
  return {
    groups: BE_TENSES.map((T, ti) => ({
      key: T.id,
      name: `Be — ${T.name}`,
      si: T.si,
      formula: T.formula,
      items: list.filter((_, i) => (one ? T === one : i % BE_TENSES.length === ti)).map((b) => ({ title: title(b), si: label(b.si), tables: [{ rows: buildBe(b, T.id) }] })),
    })).filter((g) => g.items.length),
  };
}

const verbTitle = (v: Verb) => v.en + (v.ov.o ? " " + v.ov.o.split("/")[0] : "");
const patternItems = (kind: PatternKind, list: Verb[], which: "all" | "mix" = "all"): Item[] =>
  list.map((v, i) => ({ title: verbTitle(v), si: v.si, tables: patternTables(kind, v, i, which).tables.map((t) => ({ ...t, label: which === "mix" ? undefined : t.label })) }));

/** would / used to: word by word (all 4 patterns each), or one group per pattern */
function wouldList(kind: "would" | "used", list: Verb[], mode: Mode): { items?: Item[]; groups?: Group[] } {
  if (mode === "word") return { items: patternItems(kind, list, "all") };
  const pats = kind === "would" ? WOULD : USED;
  const items = patternItems(kind, list, "mix");
  return { groups: pats.map((p, k) => ({ key: p.id, name: p.name, si: p.si, formula: p.formula, items: items.filter((_, i) => i % 4 === k) })) };
}

function Part({ data }: { data: { items?: Item[]; groups?: Group[] } }) {
  return data.items ? <Tables items={data.items} /> : <Groups groups={data.groups ?? []} />;
}

const size = (d: { items?: Item[]; groups?: Group[] }) => (d.items ? d.items.reduce((a, x) => a + x.tables.length, 0) : (d.groups ?? []).reduce((a, g) => a + g.items.length, 0));

export default function AllInOnePrint() {
  const [picked, setOn] = useState<Record<PartId, boolean>>(() => Object.fromEntries(PART_IDS.map((p) => [p, true])) as Record<PartId, boolean>);
  const [mode, setMode] = useState<Mode>("word");
  const [limit, setLimit] = useState(50);
  const [printing, setPrinting] = useState(false);
  // the book is built in the browser only: prerendered, it would be a 60 MB page
  const [ready, setReady] = useState(false);

  // ?parts=be,either&tense=word&limit=100 — opens with just those parts
  useEffect(() => {
    setReady(true);
    const q = new URLSearchParams(location.search);
    const parts = q.get("parts");
    if (parts) setOn(Object.fromEntries(PART_IDS.map((p) => [p, parts.split(",").includes(p)])) as Record<PartId, boolean>);
    const t = q.get("tense");
    if (t && (t === "mix" || t === "word" || TENSES.some((x) => x.id === t))) setMode(t as Mode);
    const l = q.get("limit");
    if (l && !Number.isNaN(Number(l))) setLimit(Number(l));
  }, []);

  // after the chosen parts have rendered, open the print window (choose "Save as PDF" there)
  useEffect(() => {
    if (!printing) return;
    const id = requestAnimationFrame(() =>
      setTimeout(() => {
        window.print();
        setPrinting(false);
      }, 400),
    );
    return () => cancelAnimationFrame(id);
  }, [printing]);

  // nothing is rendered into the book until the page is open in the browser
  const on = ready ? picked : (Object.fromEntries(PART_IDS.map((p) => [p, false])) as Record<PartId, boolean>);
  const info = partsInfo(mode, limit);
  const chosen = info.filter((p) => picked[p.id]);
  const pages = chosen.reduce((a, p) => a + p.pages, 0) + 2;
  const allPages = info.reduce((a, p) => a + p.pages, 0) + 2;
  const cut = <T,>(list: readonly T[]) => (mode === "word" && limit ? list.slice(0, limit) : list.slice());

  const save = (ids: PartId[] | "all") => {
    setOn(Object.fromEntries(PART_IDS.map((p) => [p, ids === "all" || ids.includes(p)])) as Record<PartId, boolean>);
    setPrinting(true);
  };

  /* eslint-disable react-hooks/exhaustive-deps -- cut() only depends on mode and limit */
  const be = useMemo(() => (on.be ? beList(cut(BE_LIST), mode) : {}), [on.be, mode, limit]);
  const either = useMemo(() => (on.either ? patternItems("either", EITHER) : []), [on.either]);
  const neither = useMemo(() => (on.neither ? patternItems("neither", NEITHER) : []), [on.neither]);
  const ifs = useMemo(() => (on.if ? patternItems("if", IFV) : []), [on.if]);
  const would = useMemo(() => (on.would ? wouldList("would", cut(IFV), mode) : {}), [on.would, mode, limit]);
  const used = useMemo(() => (on.used ? wouldList("used", cut(IFV), mode) : {}), [on.used, mode, limit]);
  const verbs = useMemo(() => (on.verbs ? verbList(cut(VERBS), mode) : {}), [on.verbs, mode, limit]);
  const idioms = useMemo(() => (on.idioms ? verbList(cut(IDIOM_LIST), mode) : {}), [on.idioms, mode, limit]);
  const phrases = useMemo(() => (on.phrases ? verbList(cut(PHRASE_LIST), mode) : {}), [on.phrases, mode, limit]);
  /* eslint-enable react-hooks/exhaustive-deps */

  const note = mode === "word" ? "word by word — every tense for each word" : mode === "mix" ? "each word in one tense — all tenses covered" : TENSES.find((t) => t.id === mode)!.name;
  let n = 0;
  const btn = (active: boolean): React.CSSProperties => ({ padding: "6px 12px", borderRadius: 8, border: "1px solid #c4b5fd", background: active ? "#7c5cff" : "#fff", color: active ? "#fff" : "#111", fontSize: 13, cursor: "pointer" });

  return (
    <div className="print-root" style={paper}>
      {/* ---- controls (not printed) ---- */}
      <div className="no-print space-y-4 mb-6" style={{ background: "#f4f1ff", borderRadius: 12, padding: 16 }}>
        <div style={{ fontSize: 22, fontWeight: 800 }}>📚 All sentence patterns · සියලු වාක්‍ය රටා</div>

        <div style={{ background: "#fff", borderRadius: 10, padding: 12 }} className="space-y-2">
          <div className="font-bold">1. How to arrange · සකසන ආකාරය</div>
          <div className="flex flex-wrap gap-2 items-center text-sm">
            <button style={btn(mode === "word")} onClick={() => setMode("word")}>📖 Word by word — every tense (I am sad → I was sad → I have been sad …)</button>
            <button style={btn(mode === "mix")} onClick={() => setMode("mix")}>🔀 Grouped by tense — each word once</button>
          </div>
          {mode === "word" && (
            <div className="flex flex-wrap gap-2 items-center text-sm">
              <b>Words per part:</b>
              {LIMITS.map((l) => (
                <button key={l} style={btn(limit === l)} onClick={() => setLimit(l)}>{l || "All (very big)"}</button>
              ))}
              <span style={{ color: "#666" }}>Every word has 9 – 18 tables, so “All” makes tens of thousands of pages.</span>
            </div>
          )}
          {mode !== "word" && (
            <div className="flex flex-wrap gap-1 items-center text-sm">
              <b>Tense:</b>
              <button style={btn(mode === "mix")} onClick={() => setMode("mix")}>All tenses covered</button>
              {TENSES.map((t) => (
                <button key={t.id} style={btn(mode === t.id)} onClick={() => setMode(t.id)}>{t.name}</button>
              ))}
            </div>
          )}
        </div>

        <div style={{ background: "#fff", borderRadius: 10, padding: 12 }} className="space-y-2">
          <div className="font-bold">2. ⬇ Download / save as PDF · PDF ලෙස සුරකින්න</div>
          <div className="text-sm" style={{ color: "#555" }}>
            Press a button → the print window opens → choose <b>“Save as PDF”</b> as the printer → <b>Save</b>. Page numbers are on every page.
            <span className="si" style={{ display: "block", ...si }}>බොත්තම ඔබන්න → මුද්‍රණ කවුළුවේ “Save as PDF” තෝරන්න → Save. සෑම පිටුවකම පිටු අංකය ඇත.</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button style={btn(true)} disabled={printing} onClick={() => save("all")}>
              ⬇ Everything · ~{allPages.toLocaleString()} pages
            </button>
            {info.map((p) => (
              <button key={p.id} style={btn(false)} disabled={printing} onClick={() => save([p.id])}>
                ⬇ {p.title} · ~{p.pages.toLocaleString()} p
              </button>
            ))}
          </div>
          {printing && <div className="text-sm font-bold" style={{ color: "#7c5cff" }}>Preparing pages… the print window opens in a moment.</div>}
        </div>

        <div style={{ background: "#fff", borderRadius: 10, padding: 12 }} className="space-y-2">
          <div className="font-bold">3. 🖨️ Or tick the parts you want and print · කොටස් තෝරා මුද්‍රණය කරන්න</div>
          <div className="grid sm:grid-cols-2 gap-2">
            {info.map((p) => (
              <label key={p.id} className="flex items-center gap-2 text-sm" style={{ background: "#faf9ff", borderRadius: 8, padding: "6px 10px" }}>
                <input type="checkbox" checked={picked[p.id]} onChange={() => setOn({ ...picked, [p.id]: !picked[p.id] })} />
                <span>
                  <b>{p.title}</b> <span style={{ color: "#666" }}>· {p.count} · ~{p.pages.toLocaleString()} pages</span>
                </span>
              </label>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button className="btn3d gold" onClick={() => window.print()}>🖨 Print / Save as PDF</button>
            <span className="text-sm" style={{ color: "#555" }}>
              Selected: about <b>{pages.toLocaleString()} pages</b>.
            </span>
          </div>
        </div>
      </div>

      {/* ---- the book ---- */}
      <PrintCover
        icon="📚"
        title="All Sentence Patterns"
        subtitle="Grammar · 18 Tenses · Verb Be · Either · Neither · If · Would · Used to · Verbs · Idioms · Phrases"
        si="සියලු ඉංග්‍රීසි වාක්‍ය රටා — සිංහල තේරුම් සමඟ"
        lines={["I · We · You · He · She · It · They", "Positive · Positive Question · Negative · Negative Question", note]}
      />
      <section className="print-page">
        <h2 style={{ fontSize: 24, fontWeight: 800 }}>Contents · පටුන</h2>
        <ol style={{ fontSize: 15, lineHeight: 2 }}>
          {chosen.map((p) => (
            <li key={p.id}>
              <b>{p.title}</b> <span className="si" style={si}>— {p.si}</span> <span style={{ color: "#777" }}>({p.count})</span>
            </li>
          ))}
        </ol>
      </section>

      {on.grammar && (
        <div style={partStart}>
          <PartTitle n={++n} title="Grammar patterns" sub="ව්‍යාකරණ රටා — සූත්‍ර, වගු සහ උදාහරණ" />
          <GrammarGuidePrint patternsOnly />
        </div>
      )}
      {on.tenses && (
        <div style={partStart}>
          <PartTitle n={++n} title="All 18 tenses" sub="කාල 18 — ධනාත්මක, ප්‍රශ්න, නිෂේධ, නිෂේධ ප්‍රශ්න (eat · කනවා)" />
          {TENSES.map((T) => (
            <section key={T.id} style={{ breakInside: "avoid", marginBottom: 14 }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, margin: "6px 0 4px" }}>
                {T.name} <span className="si" style={{ ...si, fontWeight: 400 }}>· {T.si}</span>
                <code style={{ fontSize: 11, marginLeft: 8, color: "#0e7490" }}>{T.formula}</code>
              </h3>
              <PrintFormTable rows={tenseRows(T.id)} />
            </section>
          ))}
        </div>
      )}
      {on.be && (
        <div style={partStart}>
          <PartTitle n={++n} title={`Verb To Be · ${size(be).toLocaleString()} tables`} sub={`'වීම' ක්‍රියාව — am / was / have been / had been / will be … — ${note}`} />
          <Part data={be} />
        </div>
      )}
      {on.either && (
        <div style={partStart}>
          <PartTitle n={++n} title={`Either · ${EITHER.length} verbs · 12 tenses & modals`} sub="නිෂේධ + either — “…ත් නැහැ” — සියලු කාල" />
          <Tables items={either} />
        </div>
      )}
      {on.neither && (
        <div style={partStart}>
          <PartTitle n={++n} title={`Neither · ${NEITHER.length} verbs · 12 tenses & modals`} sub="…, and neither do I — “…, මමත් නැහැ” — සියලු කාල" />
          <Tables items={neither} />
        </div>
      )}
      {on.if && (
        <div style={partStart}>
          <PartTitle n={++n} title={`If — conditionals · ${IFV.length} tables`} sub={`කොන්දේසි වාක්‍ය — ${IF_HEAD.map((h, k) => `${h}: ${IF_FORMULA[k]}`).join(" · ")}`} />
          <Tables items={ifs} />
        </div>
      )}
      {on.would && (
        <div style={partStart}>
          <PartTitle n={++n} title={`Would · ${size(would).toLocaleString()} tables`} sub="would · would have · would like to · would rather" />
          <Part data={would} />
        </div>
      )}
      {on.used && (
        <div style={partStart}>
          <PartTitle n={++n} title={`Used to · ${size(used).toLocaleString()} tables`} sub="used to · be used to · was used to · get used to" />
          <Part data={used} />
        </div>
      )}
      {on.verbs && (
        <div style={partStart}>
          <PartTitle n={++n} title={`Verbs · ${size(verbs).toLocaleString()} tables`} sub={`ක්‍රියා පද — ${note}`} />
          <Part data={verbs} />
        </div>
      )}
      {on.idioms && (
        <div style={partStart}>
          <PartTitle n={++n} title={`Idioms · ${size(idioms).toLocaleString()} tables`} sub={`වාග් ප්‍රයෝග — ${note}`} />
          <Part data={idioms} />
        </div>
      )}
      {on.phrases && (
        <div style={partStart}>
          <PartTitle n={++n} title={`Phrases · ${size(phrases).toLocaleString()} tables`} sub={`වාක්‍ය ඛණ්ඩ — ${note}`} />
          <Part data={phrases} />
        </div>
      )}
    </div>
  );
}
