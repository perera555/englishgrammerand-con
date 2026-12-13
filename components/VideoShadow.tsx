"use client";

import { useEffect, useRef, useState } from "react";
import { facebookEmbed, videoKind } from "./ConversationPlayer";
import { errorText, listen, record, recognitionSupported, type Listening, type Recording } from "@/lib/shadow";
import Tr from "./Tr";
import { useLang } from "@/lib/prefs";

type Video = { id: number; title: string; si?: string; creator?: string; level: string; url: string; shadow?: boolean; wide?: boolean };
type Take = { text: string; audio: string | null };

/** Shadow a real Facebook reel: watch a bit, pause, repeat it into the mic, compare with your recording. */
export default function VideoShadow({ onlyShadow = false }: { onlyShadow?: boolean }) {
  const [lang] = useLang();
  const say = (en: string, si: string) => (lang === "si" ? si : en);
  const [videos, setVideos] = useState<Video[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [sel, setSel] = useState<Video | null>(null);
  const [on, setOn] = useState(false);
  const [live, setLive] = useState("");
  const [takes, setTakes] = useState<Take[]>([]);
  const [error, setError] = useState("");
  const listening = useRef<Listening | null>(null);
  const recording = useRef<Recording | null>(null);

  useEffect(() => {
    fetch("/api/videos")
      .then((r) => r.json())
      .then((d) => {
        const list: Video[] = (d.videos ?? []).filter((v: Video) => videoKind(v.url) === "facebook" && facebookEmbed(v.url) && (!onlyShadow || v.shadow));
        setVideos(list);
        setSel(list[0] ?? null);
      })
      .catch(() => setFailed(true));
  }, [onlyShadow]);

  const stop = async () => {
    listening.current?.stop();
    listening.current = null;
    const rec = recording.current;
    recording.current = null;
    const audio = rec ? await rec.stop() : null;
    setOn(false);
    return audio;
  };

  const start = async () => {
    setError("");
    setLive("");
    setOn(true);
    try {
      recording.current = await record();
    } catch {
      setOn(false);
      return setError(say(...errorText["not-allowed"]));
    }
    let text = "";
    if (!recognitionSupported()) return; // record only; user presses Stop
    listening.current = listen({
      onText: (t) => {
        text = t;
        setLive(t);
      },
      onDone: async (alts, err) => {
        const audio = await stop();
        if (err && err !== "no-speech") setError(say(...(errorText[err] ?? errorText["no-speech"])));
        setTakes((t) => [{ text: alts[0] ?? text, audio }, ...t].slice(0, 8));
        setLive("");
      },
    });
  };

  const stopByHand = async () => {
    if (listening.current) return listening.current.stop(); // onDone saves the take
    const audio = await stop();
    setTakes((t) => [{ text: "", audio }, ...t].slice(0, 8));
  };

  if (failed) return <div className="card3d p-6"><Tr en="Videos need an internet connection." si="වීඩියෝ සඳහා අන්තර්ජාල සම්බන්ධතාවය අවශ්‍යයි." /></div>;
  if (!videos) return <div className="card3d p-6 animate-pulse"><Tr en="Loading videos…" si="වීඩියෝ පූරණය වෙමින්…" /></div>;
  if (!sel) return <div className="card3d p-6"><Tr en="No videos yet." si="තවම වීඩියෝ නැත." /></div>;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {videos.map((v) => (
          <button key={v.id} className={`chip ${sel.id === v.id ? "on" : ""}`} onClick={() => { void stop(); setSel(v); setTakes([]); }}>
            🎬 {v.title}
          </button>
        ))}
      </div>
      <div className="grid lg:grid-cols-[420px_1fr] gap-6 items-start">
        <div className="card3d overflow-hidden bg-black">
          <iframe
            key={sel.id}
            title={sel.title}
            src={facebookEmbed(sel.url, sel.wide)!}
            className="w-full"
            style={{ aspectRatio: sel.wide ? "16 / 9" : "9 / 16", border: 0 }}
            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
        <section className="card3d p-6 space-y-5">
          <div>
            <h2 className="title-3d text-2xl">{sel.title}</h2>
            {sel.si && <p className="si" style={{ color: "var(--si)" }}>{sel.si}</p>}
            <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
              {sel.level}
              {sel.creator && <> · <Tr en="Video by" si="වීඩියෝව" /> {sel.creator} · <a className="underline" href={sel.url} target="_blank" rel="noreferrer">Facebook ↗</a></>}
            </p>
          </div>
          <ol className="list-decimal pl-5 space-y-1 text-sm">
            <li><Tr en="Play the video and listen to one sentence." si="වීඩියෝව වාදනය කර එක් වාක්‍යයකට සවන් දෙන්න." /></li>
            <li><Tr en="Pause it, press 🎤 and say the same sentence the same way." si="එය නවත්වා 🎤 ඔබා එම වාක්‍යයම එලෙසම කියන්න." /></li>
            <li><Tr en="Read what I heard and play your voice. Repeat until it sounds the same." si="මට ඇසුණු දේ කියවා ඔබේ හඬට සවන් දෙන්න. සමාන වන තුරු නැවත කරන්න." /></li>
          </ol>
          {on ? (
            <div className="space-y-3">
              <div className="rounded-xl p-4 text-center" style={{ background: "var(--danger-soft)" }}>
                <div className="font-bold" style={{ color: "var(--danger)" }}>🔴 <Tr en="Recording… speak now" si="පටිගත වෙමින්… දැන් කතා කරන්න" /></div>
                {live && <div className="mt-1">“{live}”</div>}
              </div>
              <button className="btn3d red w-full" onClick={stopByHand}>■ <Tr en="Stop" si="නවත්වන්න" /></button>
            </div>
          ) : (
            <button className="btn3d w-full" onClick={start}>🎤 <Tr en="Repeat the sentence" si="වාක්‍යය නැවත කියන්න" /></button>
          )}
          {error && <div className="rounded-xl p-3 text-sm" style={{ background: "var(--danger-soft)", color: "var(--danger)" }}>{error}</div>}
          {takes.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-bold"><Tr en="Your tries" si="ඔබේ උත්සාහයන්" /></h3>
              {takes.map((t, i) => (
                <div key={i} className="rounded-xl p-3 flex flex-wrap items-center gap-3" style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}>
                  <span className="chip">#{takes.length - i}</span>
                  <span className="flex-1 min-w-[160px]">{t.text ? `“${t.text}”` : <span style={{ color: "var(--muted)" }}><Tr en="(recorded)" si="(පටිගත විය)" /></span>}</span>
                  {t.audio && <audio src={t.audio} controls className="h-9" />}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
