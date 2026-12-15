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
/** word by word with a limit: the book is split into numbered books (book 0 = words 1–limit …) */
const LONGEST = Math.max(VERBS.length, BE_LIST.length, IFV.length);
export const bookCount = (limit: number) => (limit ? Math.ceil(LONGEST / limit) : 1);

function partsInfo(mode: Mode, limit: number, book: number) {
  const s = (x: number) => x.toLocaleString();
  const cut = (n: number) => (mode === "word" && limit ? Math.max(0, Math.min(limit, n - book * limit)) : n);
  const word = mode === "word";
  const eN = cut(EITHER.length);
  const nN = cut(NEITHER.length);
  const iN = cut(IFV.length);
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
  const first = book === 0 || mode !== "word" || !limit;
  return [
    { id: "grammar" as const, title: "Grammar patterns", si: "ව්‍යාකරණ රටා", pages: first ? 27 : 0, count: first ? `${TOPICS.length} topics` : "in Book 1" },
    { id: "tenses" as const, title: "All 18 tenses", si: "කාල 18 සියල්ල", pages: first ? 19 : 0, count: first ? `${TENSES.length} tables · ${TENSES.length * 28} sentences` : "in Book 1" },
    { id: "be" as const, title: "Verb To Be", si: "'වීම' ක්‍රියාව", pages: Math.ceil(beT / (word ? 1.32 : 1.77)), count: `${s(beN)} words ${word ? `× ${BE_TENSES.length} tenses = ${s(beT)} tables` : "· all 9 tenses covered"} · ${s(beT * 28)} sentences` },
    { id: "either" as const, title: "Either (all tenses)", si: "Either — සියලු කාල", pages: Math.ceil(eN * 3 * 1.0), count: `${eN} verbs × 12 tenses · ${s(eN * 84)} sentences` },
    { id: "neither" as const, title: "Neither (all tenses)", si: "Neither — සියලු කාල", pages: Math.ceil(nN * 3 * 1.24), count: `${nN} verbs × 12 tenses · ${s(nN * 84)} sentences` },
    { id: "if" as const, title: "If — conditionals", si: "If — කොන්දේසි වාක්‍ය", pages: Math.ceil(iN), count: `${s(iN)} verbs × 4 conditionals · ${s(iN * 28)} sentences` },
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

function Tables({ items, start = 0 }: { items: Item[]; start?: number }) {
  return (
    <>
      {items.map((s, i) => (
        <ItemTables key={s.title + i} s={s} n={start + i + 1} />
      ))}
    </>
  );
}

/** a titled box per group (a tense, or a would / used-to pattern), its tables below */
function Groups({ groups, start = 0 }: { groups: Group[]; start?: number }) {
  let k = start;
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

function Part({ data, start = 0 }: { data: { items?: Item[]; groups?: Group[] }; start?: number }) {
  return data.items ? <Tables items={data.items} start={start} /> : <Groups groups={data.groups ?? []} start={start} />;
}

const size = (d: { items?: Item[]; groups?: Group[] }) => (d.items ? d.items.reduce((a, x) => a + x.tables.length, 0) : (d.groups ?? []).reduce((a, g) => a + g.items.length, 0));

export default function AllInOnePrint() {
  const [picked, setOn] = useState<Record<PartId, boolean>>(() => Object.fromEntries(PART_IDS.map((p) => [p, true])) as Record<PartId, boolean>);
  const [mode, setMode] = useState<Mode>("word");
  const [limit, setLimitRaw] = useState(50);
  const [book, setBook] = useState(0); // word by word: which book (words book*limit+1 …)
  const setLimit = (l: number) => {
    setLimitRaw(l);
    setBook(0);
  };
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
    if (l && !Number.isNaN(Number(l))) setLimitRaw(Number(l));
    const b = q.get("book");
    if (b && Number(b) >= 1) setBook(Number(b) - 1);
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
  // later books: parts whose list has ended are left out
  const has = (id: PartId) => (partsInfo(mode, limit, mode === "word" && limit > 0 ? Math.min(book, bookCount(limit) - 1) : 0).find((p) => p.id === id)?.pages ?? 0) > 0;
  const on = Object.fromEntries(PART_IDS.map((p) => [p, ready && picked[p] && has(p)])) as Record<PartId, boolean>;
  const split = mode === "word" && limit > 0;
  const books = split ? bookCount(limit) : 1;
  const bk = split ? Math.min(book, books - 1) : 0;
  const start = bk * limit; // numbering of the first word in this book
  const first = bk === 0;
  const info = partsInfo(mode, limit, bk).filter((p) => first || (p.id !== "grammar" && p.id !== "tenses"));
  const chosen = info.filter((p) => picked[p.id] && p.pages > 0);
  const pages = chosen.reduce((a, p) => a + p.pages, 0) + 2;
  const allPages = info.reduce((a, p) => a + p.pages, 0) + 2;
  const cut = <T,>(list: readonly T[]) => (split ? list.slice(start, start + limit) : list.slice());

  const save = (ids: PartId[] | "all") => {
    setOn(Object.fromEntries(PART_IDS.map((p) => [p, ids === "all" || ids.includes(p)])) as Record<PartId, boolean>);
    setPrinting(true);
  };

  /* eslint-disable react-hooks/exhaustive-deps -- cut() only depends on mode, limit and the book */
  // each verb keeps its own number i (Neither picks its "other person" by it), so slice after building
  const slicePat = (kind: PatternKind, list: Verb[]): Item[] =>
    cut(list.map((_, i) => i)).map((i) => ({ title: verbTitle(list[i]), si: list[i].si, tables: patternTables(kind, list[i], i).tables }));
  const be = useMemo(() => (on.be ? beList(cut(BE_LIST), mode) : {}), [on.be, mode, limit, bk]);
  const either = useMemo(() => (on.either ? slicePat("either", EITHER) : []), [on.either, mode, limit, bk]);
  const neither = useMemo(() => (on.neither ? slicePat("neither", NEITHER) : []), [on.neither, mode, limit, bk]);
  const ifs = useMemo(() => (on.if ? slicePat("if", IFV) : []), [on.if, mode, limit, bk]);
  const would = useMemo(() => (on.would ? wouldList("would", cut(IFV), mode) : {}), [on.would, mode, limit, bk]);
  const used = useMemo(() => (on.used ? wouldList("used", cut(IFV), mode) : {}), [on.used, mode, limit, bk]);
  const verbs = useMemo(() => (on.verbs ? verbList(cut(VERBS), mode) : {}), [on.verbs, mode, limit, bk]);
  const idioms = useMemo(() => (on.idioms ? verbList(cut(IDIOM_LIST), mode) : {}), [on.idioms, mode, limit, bk]);
  const phrases = useMemo(() => (on.phrases ? verbList(cut(PHRASE_LIST), mode) : {}), [on.phrases, mode, limit, bk]);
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
          {split && (
            <div className="space-y-1 text-sm">
              <div>
                <b>Book:</b> everything is split into <b>{books} books</b> of {limit} words each — save them one by one to get every sentence.
                <span className="si" style={{ display: "block", ...si }}>සියල්ල පොත් {books} කට බෙදා ඇත — සියලු වාක්‍ය ලබා ගැනීමට එකින් එක සුරකින්න.</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {Array.from({ length: books }, (_, b) => (
                  <button key={b} style={btn(bk === b)} onClick={() => setBook(b)} title={`words ${b * limit + 1}–${(b + 1) * limit}`}>
                    Book {b + 1} <span style={{ opacity: 0.7, fontSize: 11 }}>({b * limit + 1}–{(b + 1) * limit})</span>
                  </button>
                ))}
              </div>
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
              ⬇ {split ? `Book ${bk + 1} — everything` : "Everything"} · ~{allPages.toLocaleString()} pages
            </button>
            {info.filter((p) => p.pages > 0).map((p) => (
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
        lines={[
          ...(split ? [`Book ${bk + 1} of ${books} · words ${start + 1}–${start + limit}`] : []),
          "I · We · You · He · She · It · They",
          "Positive · Positive Question · Negative · Negative Question",
          note,
        ]}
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

      {on.grammar && first && (
        <div style={partStart}>
          <PartTitle n={++n} title="Grammar patterns" sub="ව්‍යාකරණ රටා — සූත්‍ර, වගු සහ උදාහරණ" />
          <GrammarGuidePrint patternsOnly />
        </div>
      )}
      {on.tenses && first && (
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
          <Part data={be} start={start} />
        </div>
      )}
      {on.either && (
        <div style={partStart}>
          <PartTitle n={++n} title={`Either · ${EITHER.length} verbs · 12 tenses & modals`} sub="නිෂේධ + either — “…ත් නැහැ” — සියලු කාල" />
          <Tables items={either} start={start} />
        </div>
      )}
      {on.neither && (
        <div style={partStart}>
          <PartTitle n={++n} title={`Neither · ${NEITHER.length} verbs · 12 tenses & modals`} sub="…, and neither do I — “…, මමත් නැහැ” — සියලු කාල" />
          <Tables items={neither} start={start} />
        </div>
      )}
      {on.if && (
        <div style={partStart}>
          <PartTitle n={++n} title={`If — conditionals · ${IFV.length} tables`} sub={`කොන්දේසි වාක්‍ය — ${IF_HEAD.map((h, k) => `${h}: ${IF_FORMULA[k]}`).join(" · ")}`} />
          <Tables items={ifs} start={start} />
        </div>
      )}
      {on.would && (
        <div style={partStart}>
          <PartTitle n={++n} title={`Would · ${size(would).toLocaleString()} tables`} sub="would · would have · would like to · would rather" />
          <Part data={would} start={start} />
        </div>
      )}
      {on.used && (
        <div style={partStart}>
          <PartTitle n={++n} title={`Used to · ${size(used).toLocaleString()} tables`} sub="used to · be used to · was used to · get used to" />
          <Part data={used} start={start} />
        </div>
      )}
      {on.verbs && (
        <div style={partStart}>
          <PartTitle n={++n} title={`Verbs · ${size(verbs).toLocaleString()} tables`} sub={`ක්‍රියා පද — ${note}`} />
          <Part data={verbs} start={start} />
        </div>
      )}
      {on.idioms && (
        <div style={partStart}>
          <PartTitle n={++n} title={`Idioms · ${size(idioms).toLocaleString()} tables`} sub={`වාග් ප්‍රයෝග — ${note}`} />
          <Part data={idioms} start={start} />
        </div>
      )}
      {on.phrases && (
        <div style={partStart}>
          <PartTitle n={++n} title={`Phrases · ${size(phrases).toLocaleString()} tables`} sub={`වාක්‍ය ඛණ්ඩ — ${note}`} />
          <Part data={phrases} start={start} />
        </div>
      )}
    </div>
  );
}
