"use client";

import { useMemo, useState } from "react";
import { buildBe, label, type BeItem } from "@/lib/be/engine";
import FormTable from "./FormTable";
import SpeakButton from "./SpeakButton";
import Tr from "./Tr";
import { useT } from "@/lib/prefs";

const PAGE = 10;

export default function BeExplorer({ items }: { items: BeItem[] }) {
  const t = useT();
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return items.map((it, i) => ({ it, n: i + 1 })).filter(({ it }) => !s || it.en.toLowerCase().includes(s) || it.si.includes(q.trim()));
  }, [items, q]);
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
          <input
            className="input inline-block text-center py-1" style={{ width: 80 }}
            type="number"
            min={1}
            max={pages}
            value={page + 1}
            onChange={(e) => e.target.value && go(Number(e.target.value) - 1)}
          />{" "}
          / {pages}
        </span>
        <button className="btn3d sm ghost" disabled={page >= pages - 1} onClick={() => go(page + 1)}><Tr en="Next" si="ඊළඟ" /> →</button>
      </div>
    ) : null;

  return (
    <div className="space-y-6">
      <div className="card3d p-4 space-y-3">
        <input
          className="input"
          placeholder={t(`Search ${items.length} words in English or Sinhala… (e.g. happy / සතුටින්)`, `වචන ${items.length} න් සොයන්න… (උදා. happy / සතුටින්)`)}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(0);
          }}
        />
        <div className="text-xs" style={{ color: "var(--muted)" }}>
          <Tr en={`${filtered.length} found · ${filtered.length * 28} sentences`} si={`${filtered.length} ක් හමු විය · වාක්‍ය ${filtered.length * 28}`} />
        </div>
        {pager()}
      </div>

      {shown.map(({ it, n }) => (
        <section key={it.en} className="card3d p-5 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="chip">#{n}</span>
            <h2 className="title-3d text-2xl">be {label(it.en)}</h2>
            <SpeakButton text={`be ${label(it.en)}`} />
            <span className="si text-lg" style={{ color: "var(--si)" }}>{label(it.si)}</span>
          </div>
          <FormTable rows={buildBe(it)} />
        </section>
      ))}
      {!shown.length && <div className="card3d p-6 text-center"><Tr en="Nothing found." si="කිසිවක් හමු නොවීය." /></div>}
      {pager()}
    </div>
  );
}
