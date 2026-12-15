"use client";

import { useMemo, useState } from "react";
import type { Verb } from "@/lib/verbs/engine";
import { past, pastParticiple, ing, third, buildSentences, FORMS, PRONOUNS, TENSES, type TenseId } from "@/lib/verbs/engine";
import FormTable from "./FormTable";
import PatternTable from "./PatternTable";
import SpeakButton from "./SpeakButton";
import Tr from "./Tr";
import { useT } from "@/lib/prefs";

const PAGE = 60;

export default function VerbExplorer({ items, kind }: { items: Verb[]; kind: "verb" | "idiom" | "phrase" }) {
  const t = useT();
  const [q, setQ] = useState("");
  const [letter, setLetter] = useState("");
  const [page, setPage] = useState(0);
  const [sel, setSel] = useState<Verb>(items[0]);
  const [mode, setMode] = useState<"one" | "all">("all");
  // "every" = each item through all 18 tenses, one after another
  const [tense, setTense] = useState<TenseId | "every">("every");

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return items.filter(
      (v) =>
        (!letter || v.en.toLowerCase().startsWith(letter)) &&
        (!s || v.en.toLowerCase().includes(s) || v.si.includes(q.trim()) || (v.ov.m ?? "").toLowerCase().includes(s)),
    );
  }, [items, q, letter]);
  const per = mode === "all" ? (tense === "every" ? 2 : 10) : PAGE;
  const pages = Math.max(1, Math.ceil(filtered.length / per));
  const shown = filtered.slice(page * per, page * per + per);

  const pick = (v: Verb) => {
    setSel(v);
    document.getElementById("pattern")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="space-y-6">
      <div className="card3d p-4 space-y-3">
        <div className="flex flex-wrap gap-2">
          <button className={`chip ${mode === "one" ? "on" : ""}`} onClick={() => { setMode("one"); setPage(0); }}>👆 <Tr en="Pick one" si="එකක් තෝරන්න" /></button>
          <button className={`chip ${mode === "all" ? "on" : ""}`} onClick={() => { setMode("all"); setPage(0); }}>📚 <Tr en="All tables (7 sentences each)" si="සියලු වගු (වාක්‍ය 7 බැගින්)" /></button>
        </div>
        {mode === "all" && (
          <div className="flex flex-wrap gap-1">
            <button className={`chip ${tense === "every" ? "on" : ""}`} onClick={() => { setTense("every"); setPage(0); }}>📖 <Tr en="All 18 tenses for each" si="එක් එක් එකට කාල 18 ම" /></button>
            {TENSES.map((x) => (
              <button key={x.id} className={`chip ${tense === x.id ? "on" : ""}`} onClick={() => { setTense(x.id); setPage(0); }}>{x.name}</button>
            ))}
          </div>
        )}
        <input
          className="input"
          placeholder={t(`Search ${items.length} ${kind}s in English or Sinhala… (e.g. eat / කනවා)`, `${items.length} න් ඉංග්‍රීසියෙන් හෝ සිංහලෙන් සොයන්න… (උදා. eat / කනවා)`)}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(0);
          }}
        />
        <div className="flex flex-wrap gap-1">
          <button className={`chip ${!letter ? "on" : ""}`} onClick={() => { setLetter(""); setPage(0); }}><Tr en="All" si="සියල්ල" /></button>
          {"abcdefghijklmnopqrstuvwxyz".split("").map((l) => (
            <button key={l} className={`chip ${letter === l ? "on" : ""}`} onClick={() => { setLetter(l); setPage(0); }}>
              {l.toUpperCase()}
            </button>
          ))}
        </div>
        <div className="text-xs" style={{ color: "var(--muted)" }}><Tr en={`${filtered.length} found · tap any item to see all its sentences`} si={`${filtered.length} ක් හමු විය · සියලු වාක්‍ය බැලීමට ඕනෑම එකක් ඔබන්න`} /></div>
        {mode === "one" && <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
          {shown.map((v) => (
            <button
              key={v.en}
              onClick={() => pick(v)}
              className="text-left rounded-xl px-3 py-2 transition"
              style={{
                background: sel.en === v.en ? "var(--primary)" : "var(--surface-2)",
                color: sel.en === v.en ? "#fff" : "inherit",
                boxShadow: sel.en === v.en ? "0 3px 0 var(--primary-ledge)" : "0 2px 0 var(--ledge)",
                border: "1px solid var(--border)",
              }}
            >
              <div className="font-semibold">{v.en}</div>
              <div className="si text-xs opacity-80 truncate">{v.si}</div>
            </button>
          ))}
        </div>}
        {pages > 1 && (
          <div className="flex items-center justify-center gap-3">
            <button className="btn3d sm ghost" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>← <Tr en="Prev" si="පෙර" /></button>
            <span className="text-sm">{page + 1} / {pages}</span>
            <button className="btn3d sm ghost" disabled={page >= pages - 1} onClick={() => setPage((p) => p + 1)}><Tr en="Next" si="ඊළඟ" /> →</button>
          </div>
        )}
      </div>

      {mode === "all" &&
        shown.map((v, i) => {
          const list = tense === "every" ? TENSES : TENSES.filter((x) => x.id === tense);
          return (
            <section key={v.en} className="card3d p-5 space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="chip">#{filtered.indexOf(v) + 1}</span>
                <h2 className="title-3d text-2xl">{v.en}</h2>
                <SpeakButton text={v.en} />
                <span className="si text-lg" style={{ color: "var(--si)" }}>{v.si}</span>
                {list.length === 1 && <span className="text-xs ml-auto" style={{ color: "var(--muted)" }}>{list[0].name}</span>}
              </div>
              {v.ov.m && <p className="text-sm" style={{ color: "var(--muted)" }}><Tr en="Meaning:" si="තේරුම:" /> {v.ov.m}</p>}
              {list.map((T, k) => {
                const rows = buildSentences(v, T.id);
                return (
                  <div key={T.id} className="space-y-2">
                    {list.length > 1 && (
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="chip">{k + 1}</span>
                        <b>{T.name}</b>
                        <span className="si text-sm" style={{ color: "var(--si)" }}>{T.si}</span>
                        <code className="text-xs" style={{ color: "var(--muted)" }}>{T.formula}</code>
                      </div>
                    )}
                    <FormTable
                      rows={PRONOUNS.map((p) => ({
                        pronoun: p.en,
                        pronounSi: p.si,
                        cells: FORMS.map((f) => rows.find((r) => r.pronoun === p.en && r.form === f)!),
                      }))}
                    />
                  </div>
                );
              })}
              {i === shown.length - 1 && pages > 1 && (
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button className="btn3d sm ghost" disabled={page === 0} onClick={() => { setPage((p) => p - 1); window.scrollTo({ top: 0 }); }}>← <Tr en="Prev" si="පෙර" /></button>
                  <span className="text-sm">{page + 1} / {pages}</span>
                  <button className="btn3d sm ghost" disabled={page >= pages - 1} onClick={() => { setPage((p) => p + 1); window.scrollTo({ top: 0 }); }}><Tr en="Next" si="ඊළඟ" /> →</button>
                </div>
              )}
            </section>
          );
        })}

      {mode === "one" && <div id="pattern" className="card3d p-5 sm:p-6 space-y-4 scroll-mt-24">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="title-3d text-3xl">{sel.en}</h2>
          <SpeakButton text={sel.en} small={false} />
          <span className="si text-xl" style={{ color: "var(--si)" }}>{sel.si}</span>
        </div>
        {sel.ov.m && <p style={{ color: "var(--muted)" }}><Tr en="Meaning:" si="තේරුම:" /> {sel.ov.m}</p>}
        {kind === "verb" && (
          <div className="flex flex-wrap gap-2 text-sm">
            <span className="chip">V1: {sel.en}</span>
            <span className="chip">V-s: {third(sel.en)}</span>
            <span className="chip">V2: {past(sel.en)}</span>
            <span className="chip">V3: {pastParticiple(sel.en)}</span>
            <span className="chip">V-ing: {ing(sel.en)}</span>
            <span className="chip si">අතීත: {sel.siPast}</span>
          </div>
        )}
        <PatternTable verb={sel} />
      </div>}
    </div>
  );
}
