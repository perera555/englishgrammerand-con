"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { speak, stopSpeaking } from "@/lib/speech";
import { bestScore, errorText, listen, loadScores, record, recognitionSupported, recorderSupported, saveScore, type Listening, type Recording } from "@/lib/shadow";
import Tr from "./Tr";
import { useLang } from "@/lib/prefs";

export type ShadowLine = { speaker: string; en: string; si: string };
export type ShadowConv = { id: string; title: string; si: string; lines: ShadowLine[] };
export type ShadowBook = { n: number; title: string; level: string; color: string; conversations: ShadowConv[] };

type Phase = "idle" | "listen" | "shadow" | "speak" | "auto";
type Result = { score: number; marks: { word: string; ok: boolean }[]; heard: string };

const RATES = [
  { v: 0.7, label: "0.7×" },
  { v: 0.85, label: "0.85×" },
  { v: 1, label: "1×" },
];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const speakAsync = (text: string, o: { rate: number; variant: number; onWord?: (c: number) => void }) =>
  new Promise<void>((resolve) => speak(text, { ...o, onEnd: resolve }));
/** time to say a sentence: ~0.42 s a word at normal speed */
const sayTime = (text: string, rate: number) => Math.max(1500, (text.split(/\s+/).length * 420) / rate);

function scoreColor(s: number) {
  return s >= 85 ? "var(--ok)" : s >= 60 ? "var(--gold)" : "var(--danger)";
}

export default function ShadowPractice({ books }: { books: ShadowBook[] }) {
  const [lang] = useLang();
  const say = (en: string, si: string) => (lang === "si" ? si : en);

  const [bookN, setBookN] = useState(books[0].n);
  const book = books.find((b) => b.n === bookN) ?? books[0];
  const [convId, setConvId] = useState(book.conversations[0].id);
  const conv = book.conversations.find((c) => c.id === convId) ?? book.conversations[0];
  const [idx, setIdx] = useState(0);
  const line = conv.lines[Math.min(idx, conv.lines.length - 1)];
  const lineId = `${conv.id}-${idx}`;
  const speakers = useMemo(() => Array.from(new Set(conv.lines.map((l) => l.speaker))), [conv]);

  const [rate, setRate] = useState(0.85);
  const [showSi, setShowSi] = useState(true);
  const [hideEn, setHideEn] = useState(false);
  const [repeats, setRepeats] = useState(2);
  const [phase, setPhase] = useState<Phase>("idle");
  const [word, setWord] = useState(-1); // char index being spoken
  const [live, setLive] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [myVoice, setMyVoice] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [turn, setTurn] = useState(0); // 0..1 progress of "your turn" in auto mode
  const [scores, setScores] = useState<Record<string, number>>({});
  const [canCheck, setCanCheck] = useState(true);
  const [canRecord, setCanRecord] = useState(true);

  const run = useRef(0); // bumps to cancel whatever is running
  const listening = useRef<Listening | null>(null);
  const recording = useRef<Recording | null>(null);

  useEffect(() => {
    setScores(loadScores());
    setCanCheck(recognitionSupported());
    setCanRecord(recorderSupported());
  }, []);

  const variant = (speaker: string) => Math.max(0, speakers.indexOf(speaker));

  /** stop everything that is playing/recording */
  const stopAll = async () => {
    run.current++;
    stopSpeaking();
    listening.current?.stop();
    listening.current = null;
    const rec = recording.current;
    recording.current = null;
    if (rec) {
      const url = await rec.stop();
      if (url) setMyVoice(url);
    }
    setPhase("idle");
    setWord(-1);
    setTurn(0);
  };

  const goto = (i: number) => {
    void stopAll();
    setIdx(Math.max(0, Math.min(conv.lines.length - 1, i)));
    setResult(null);
    setMyVoice(null);
    setLive("");
    setError("");
  };
  const pickConv = (id: string) => {
    void stopAll();
    setConvId(id);
    setIdx(0);
    setResult(null);
    setMyVoice(null);
    setLive("");
    setError("");
  };
  const pickBook = (n: number) => {
    setBookN(n);
    pickConv(books.find((b) => b.n === n)!.conversations[0].id);
  };

  const startRecording = async () => {
    if (!canRecord) return;
    try {
      recording.current = await record();
    } catch {
      setError(say(...errorText["not-allowed"]));
    }
  };

  /** 1. Listen */
  const doListen = async () => {
    await stopAll();
    const my = run.current;
    setPhase("listen");
    await speakAsync(line.en, { rate, variant: variant(line.speaker), onWord: setWord });
    if (run.current === my) {
      setPhase("idle");
      setWord(-1);
    }
  };

  /** 2. Shadow: speak WITH the voice while it records you */
  const doShadow = async () => {
    await stopAll();
    const my = run.current;
    setError("");
    setMyVoice(null);
    setPhase("shadow");
    await startRecording();
    await speakAsync(line.en, { rate, variant: variant(line.speaker), onWord: setWord });
    await wait(700);
    if (run.current === my) await stopAll();
  };

  /** 3. Say it alone: record + check */
  const doSpeak = async () => {
    await stopAll();
    const my = run.current;
    setError("");
    setResult(null);
    setLive("");
    setMyVoice(null);
    setPhase("speak");
    await startRecording();
    if (!canCheck) {
      // no speech recognition: just record for the time it takes to say it
      await wait(sayTime(line.en, rate) + 1500);
      if (run.current === my) await stopAll();
      return;
    }
    listening.current = listen({
      onText: setLive,
      onDone: async (alts, err) => {
        if (run.current !== my) return;
        listening.current = null;
        await stopAll();
        if (err) return setError(say(...(errorText[err] ?? errorText["no-speech"])));
        const r = bestScore(line.en, alts);
        setResult(r);
        setScores(saveScore(lineId, r.score));
      },
    });
  };

  /** Auto: listen → your turn (pause) → repeat → next line, hands-free */
  const doAuto = async () => {
    await stopAll();
    const my = run.current;
    setPhase("auto");
    for (let i = idx; i < conv.lines.length; i++) {
      if (run.current !== my) return;
      setIdx(i);
      setResult(null);
      const l = conv.lines[i];
      for (let r = 0; r < repeats; r++) {
        if (run.current !== my) return;
        setTurn(0);
        await speakAsync(l.en, { rate, variant: variant(l.speaker), onWord: setWord });
        setWord(-1);
        if (run.current !== my) return;
        // your turn: a pause as long as the sentence, with a progress bar
        const ms = sayTime(l.en, rate) * 1.2;
        const t0 = Date.now();
        while (Date.now() - t0 < ms) {
          if (run.current !== my) return;
          setTurn((Date.now() - t0) / ms);
          await wait(100);
        }
        setTurn(0);
      }
    }
    if (run.current === my) setPhase("idle");
  };

  // stop on unmount
  useEffect(() => () => void stopAll(), []); // eslint-disable-line react-hooks/exhaustive-deps

  // keyboard: ← → lines, space = listen
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight") goto(idx + 1);
      if (e.key === "ArrowLeft") goto(idx - 1);
      if (e.key === " " && phase === "idle") {
        e.preventDefault();
        void doListen();
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });

  const done = conv.lines.map((_, i) => scores[`${conv.id}-${i}`]).filter((s) => s !== undefined);
  const avg = done.length ? Math.round(done.reduce((a, b) => a + b, 0) / done.length) : 0;
  const busy = phase !== "idle";

  // sentence with the spoken word highlighted
  const sentence = useMemo(() => {
    let pos = 0;
    return line.en.split(/(\s+)/).map((part, i) => {
      const start = pos;
      pos += part.length;
      const now = word >= start && word < pos && part.trim();
      return (
        <span key={i} style={now ? { background: "var(--primary-soft)", color: "var(--primary)", borderRadius: 6 } : undefined}>
          {part}
        </span>
      );
    });
  }, [line.en, word]);

  return (
    <div className="grid lg:grid-cols-[300px_1fr] gap-6 items-start">
      {/* ---- choose what to practise ---- */}
      <aside className="card3d side-sticky p-4 space-y-3">
        <label className="block">
          <span className="text-sm font-semibold"><Tr en="Book" si="පොත" /></span>
          <select className="input mt-1" value={bookN} onChange={(e) => pickBook(Number(e.target.value))}>
            {books.map((b) => (
              <option key={b.n} value={b.n}>{b.n ? `${b.n}. ` : ""}{b.title} · {b.level}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-semibold"><Tr en="Conversation" si="සංවාදය" /></span>
          <select className="input mt-1" value={conv.id} onChange={(e) => pickConv(e.target.value)}>
            {book.conversations.map((c, i) => (
              <option key={c.id} value={c.id}>{i + 1}. {c.title}</option>
            ))}
          </select>
        </label>
        <div className="space-y-1 max-h-[45vh] overflow-y-auto pr-1">
          {conv.lines.map((l, i) => {
            const s = scores[`${conv.id}-${i}`];
            return (
              <button
                key={i}
                onClick={() => goto(i)}
                className="w-full text-left rounded-xl px-3 py-2 text-sm flex gap-2 items-start"
                style={{ background: i === idx ? "var(--primary-soft)" : "transparent", border: `1px solid ${i === idx ? "var(--primary)" : "transparent"}` }}
              >
                <span className="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0" style={{ background: s === undefined ? "var(--track)" : scoreColor(s) }} aria-hidden />
                <span className="flex-1">
                  <span className="font-semibold" style={{ color: "var(--muted)" }}>{l.speaker}: </span>
                  {l.en}
                </span>
                {s !== undefined && <span className="text-xs font-bold" style={{ color: scoreColor(s) }}>{s}%</span>}
              </button>
            );
          })}
        </div>
        <div className="text-sm pt-2 border-t" style={{ borderColor: "var(--border)", color: "var(--muted)" }}>
          <Tr en={`Practised ${done.length} / ${conv.lines.length}`} si={`පුහුණු වූ ${done.length} / ${conv.lines.length}`} />
          {done.length > 0 && <> · <Tr en="average" si="සාමාන්‍යය" /> <b style={{ color: scoreColor(avg) }}>{avg}%</b></>}
        </div>
      </aside>

      {/* ---- practice card ---- */}
      <section className="card3d p-6 sm:p-8 space-y-6 min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="chip">{conv.title}</span>
          <span className="text-sm" style={{ color: "var(--muted)" }}>
            <Tr en={`Sentence ${idx + 1} of ${conv.lines.length}`} si={`වාක්‍ය ${idx + 1} / ${conv.lines.length}`} />
          </span>
          <div className="ml-auto flex flex-wrap gap-2">
            {RATES.map((r) => (
              <button key={r.v} className={`chip ${rate === r.v ? "on" : ""}`} onClick={() => setRate(r.v)} aria-label={`Speed ${r.label}`}>{r.label}</button>
            ))}
          </div>
        </div>

        {/* sentence */}
        <div className="rounded-2xl p-5 sm:p-6 space-y-2" style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}>
          <div className="text-sm font-semibold" style={{ color: "var(--accent)" }}>{line.speaker}</div>
          {result ? (
            <p className="text-2xl sm:text-3xl font-semibold leading-snug">
              {result.marks.map((m, i) => (
                <span key={i} style={{ color: m.ok ? "var(--ok)" : "var(--danger)", textDecoration: m.ok ? "none" : "underline wavy" }}>{m.word} </span>
              ))}
            </p>
          ) : hideEn && phase !== "listen" && phase !== "shadow" && phase !== "auto" ? (
            <p className="text-2xl sm:text-3xl font-semibold" style={{ color: "var(--muted)" }}>
              🎧 <Tr en="Listen and repeat…" si="සවන් දී නැවත කියන්න…" />
            </p>
          ) : (
            <p className="text-2xl sm:text-3xl font-semibold leading-snug">{sentence}</p>
          )}
          {showSi && <p className="si text-lg" style={{ color: "var(--si)" }}>{line.si}</p>}
        </div>

        {/* live text / result */}
        {phase === "speak" && (
          <div className="rounded-xl p-4 text-center" style={{ background: "var(--danger-soft)" }}>
            <div className="font-bold" style={{ color: "var(--danger)" }}>🔴 <Tr en="Listening… say the sentence now" si="සවන් දෙමින්… දැන් වාක්‍යය කියන්න" /></div>
            {live && <div className="mt-1">“{live}”</div>}
          </div>
        )}
        {phase === "shadow" && (
          <div className="rounded-xl p-4 text-center font-bold" style={{ background: "var(--accent-soft)", color: "var(--accent)" }}>
            🎧 <Tr en="Speak along with the voice — recording you" si="හඬත් සමඟම කතා කරන්න — ඔබව පටිගත වෙමින්" />
          </div>
        )}
        {phase === "auto" && (
          <div className="rounded-xl p-4 space-y-2" style={{ background: "var(--ok-soft)" }}>
            <div className="font-bold text-center" style={{ color: "var(--ok)" }}>
              {turn > 0 ? <>🗣️ <Tr en="Your turn — repeat it!" si="ඔබේ වාරය — නැවත කියන්න!" /></> : <>🔊 <Tr en="Listen…" si="සවන් දෙන්න…" /></>}
            </div>
            <div className="h-2 rounded-full overflow-hidden" style={{ background: "var(--track)" }}>
              <div className="h-full rounded-full" style={{ width: `${turn * 100}%`, background: "var(--ok)", transition: "width .1s linear" }} />
            </div>
          </div>
        )}
        {result && (
          <div className="rounded-xl p-4 flex flex-wrap items-center gap-4" style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}>
            <div className="text-4xl font-extrabold" style={{ color: scoreColor(result.score) }}>{result.score}%</div>
            <div className="flex-1 min-w-[200px]">
              <div className="font-bold">
                {result.score >= 85 ? <Tr en="Excellent! 🎉" si="විශිෂ්ටයි! 🎉" /> : result.score >= 60 ? <Tr en="Good — try once more 👍" si="හොඳයි — තව වරක් උත්සාහ කරන්න 👍" /> : <Tr en="Keep practising 💪 Listen again, then repeat" si="දිගටම පුහුණු වන්න 💪 නැවත සවන් දී කියන්න" />}
              </div>
              <div className="text-sm" style={{ color: "var(--muted)" }}>
                <Tr en="I heard:" si="මට ඇසුණේ:" /> “{result.heard}”
              </div>
            </div>
          </div>
        )}
        {error && <div className="rounded-xl p-3 text-sm" style={{ background: "var(--danger-soft)", color: "var(--danger)" }}>{error}</div>}

        {/* main actions */}
        <div className="grid sm:grid-cols-3 gap-3">
          <button className="btn3d ghost" onClick={doListen} disabled={busy}>
            🔊 <Tr en="1. Listen" si="1. සවන් දෙන්න" />
          </button>
          <button className="btn3d cyan" onClick={doShadow} disabled={busy}>
            🎧 <Tr en="2. Shadow (speak along)" si="2. සමඟම කියන්න" />
          </button>
          <button className="btn3d" onClick={doSpeak} disabled={busy}>
            🎤 <Tr en="3. Say it & check" si="3. කියා පරීක්ෂා කරන්න" />
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {busy ? (
            <button className="btn3d red sm" onClick={() => void stopAll()}>■ <Tr en="Stop" si="නවත්වන්න" /></button>
          ) : (
            <button className="btn3d gold sm" onClick={doAuto}>
              ▶ <Tr en="Auto shadow (hands-free)" si="ස්වයංක්‍රීය පුහුණුව" />
            </button>
          )}
          <label className="text-sm flex items-center gap-2">
            <Tr en="Repeat each" si="එක් වාක්‍යයක් වාර" />
            <select className="chip" value={repeats} onChange={(e) => setRepeats(Number(e.target.value))}>
              {[1, 2, 3].map((n) => <option key={n} value={n}>{n}×</option>)}
            </select>
          </label>
          {myVoice && (
            <span className="flex items-center gap-2 text-sm">
              <Tr en="My voice:" si="මගේ හඬ:" />
              <audio src={myVoice} controls className="h-9" />
            </span>
          )}
        </div>

        {/* options + navigation */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t" style={{ borderColor: "var(--border)" }}>
          <button className={`chip ${showSi ? "on" : ""}`} onClick={() => setShowSi((s) => !s)}>සිංහල</button>
          <button className={`chip ${hideEn ? "on" : ""}`} onClick={() => setHideEn((s) => !s)}>
            🙈 <Tr en="Hide English (listening test)" si="ඉංග්‍රීසිය සඟවන්න (සවන්දීමේ පරීක්ෂණය)" />
          </button>
          <div className="ml-auto flex gap-2">
            <button className="btn3d ghost sm" onClick={() => goto(idx - 1)} disabled={idx === 0}>← <Tr en="Prev" si="පෙර" /></button>
            <button className="btn3d sm" onClick={() => goto(idx + 1)} disabled={idx >= conv.lines.length - 1}><Tr en="Next" si="ඊළඟ" /> →</button>
          </div>
        </div>
        {(!canCheck || !canRecord) && (
          <p className="text-xs" style={{ color: "var(--muted)" }}>{say(...errorText.unsupported)}</p>
        )}
      </section>
    </div>
  );
}
