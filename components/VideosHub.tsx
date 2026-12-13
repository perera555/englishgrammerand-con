"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import ConversationPlayer, { videoKind, type PlayerLine } from "./ConversationPlayer";
import PageHeader from "./PageHeader";
import Tr from "./Tr";
import VideoShadow from "./VideoShadow";

type Video = { id: number; title: string; si?: string; creator?: string; level: string; url: string; shadow?: boolean; wide?: boolean; transcript: PlayerLine[] };
export type Reel = { id: string; title: string; si: string; level: string; color: string; lines: PlayerLine[] };

export default function VideosHub({ reels }: { reels: Reel[] }) {
  const [tab, setTab] = useState<"real" | "shadow" | "reels">("real");
  const [videos, setVideos] = useState<Video[] | null>(null);
  const [error, setError] = useState("");
  const [open, setOpen] = useState<Video | null>(null);

  useEffect(() => {
    fetch("/api/videos")
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "Could not load videos");
        setVideos(d.videos);
      })
      .catch((e) => setError(e.message));
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={{ en: "Real people, real English", si: "සැබෑ මිනිසුන්, සැබෑ ඉංග්‍රීසි" }}
        title={{ en: "Conversation Videos", si: "සංවාද වීඩියෝ" }}
        text={{ en: "Watch real conversations and follow the transcript with word meanings and Sinhala translation.", si: "සැබෑ සංවාද නරඹා, වචන තේරුම් සහ සිංහල පරිවර්තනය සමඟ පිටපත අනුගමනය කරන්න." }}
      >
        <button className={`chip ${tab === "real" ? "on" : ""}`} onClick={() => setTab("real")}>🎬 <Tr en="Real videos" si="සැබෑ වීඩියෝ" /></button>
        <button className={`chip ${tab === "shadow" ? "on" : ""}`} onClick={() => setTab("shadow")}>🗣️ <Tr en="Shadow English" si="Shadow English" /></button>
        <button className={`chip ${tab === "reels" ? "on" : ""}`} onClick={() => setTab("reels")}>📱 <Tr en="Practice reels" si="පුහුණු රීල්ස්" /> ({reels.length})</button>
      </PageHeader>

      {tab === "real" && (
        <>
          {error && <div className="card3d p-4" style={{ color: "var(--danger)" }}>{error}</div>}
          {!videos && !error && <div className="card3d p-6 animate-pulse"><Tr en="Loading videos…" si="වීඩියෝ පූරණය වෙමින්…" /></div>}
          {open ? (
            <div className={`${open.wide ? "max-w-3xl" : "max-w-xl"} mx-auto space-y-3`}>
              <button className="btn3d ghost sm" onClick={() => setOpen(null)}>← <Tr en="All videos" si="සියලු වීඩියෝ" /></button>
              <ConversationPlayer key={open.id} title={open.title} si={open.si} lines={open.transcript ?? []} videoUrl={open.url} wide={open.wide} />
              {open.creator && (
                <p className="text-xs text-center" style={{ color: "var(--muted)" }}>
                  <Tr en="Video by" si="වීඩියෝව" /> {open.creator} · Facebook
                </p>
              )}
              <a href="/shadowing" className="btn3d cyan w-full">🗣️ <Tr en="Shadow this video (record yourself)" si="මෙම වීඩියෝව අනුකරණය කරන්න (ඔබව පටිගත කරන්න)" /></a>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {videos?.filter((v) => !v.shadow).map((v) => (
                <button key={v.id} onClick={() => setOpen(v)} className="scene text-left">
                  <div className="card3d overflow-hidden hover:-translate-y-1" style={{ aspectRatio: "9/14" }}>
                    <div className="h-full flex flex-col justify-end p-4 relative" style={{ background: "linear-gradient(160deg,#1e3a8a,#0f172a 60%,#7c2d12)" }}>
                      <div className="absolute inset-0 grid place-items-center text-6xl opacity-80 text-white">▶</div>
                      <span className="chip mb-2 self-start">{videoKind(v.url) === "facebook" ? "Facebook" : videoKind(v.url) === "youtube" ? "YouTube" : "Video"} · {v.level}</span>
                      <div className="font-bold relative text-white">{v.title}</div>
                      {v.creator && <div className="text-xs relative" style={{ color: "#cbd5e1" }}>{v.creator}</div>}
                      <div className="text-xs relative" style={{ color: "#cbd5e1" }}>{v.transcript?.length ? <Tr en={`${v.transcript.length} lines · synced transcript`} si={`පේළි ${v.transcript.length} · සමමුහුර්ත පිටපත`} /> : <Tr en="Transcript coming soon" si="පිටපත ඉක්මනින්" />}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            <Tr en="Admins can add more real videos (Facebook reels, YouTube or MP4) with a timed transcript from the Admin panel." si="පරිපාලකයින්ට පරිපාලක පුවරුවෙන් කාල සලකුණු කළ පිටපතක් සමඟ තවත් සැබෑ වීඩියෝ (Facebook, YouTube හෝ MP4) එක් කළ හැක." />
          </p>
        </>
      )}

      {tab === "shadow" && (
        <div className="space-y-4">
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            <Tr
              en="Shadowing videos: play one line, pause, then repeat it exactly the same way — same speed, same stress, same feeling. Your voice is recorded so you can compare."
              si="Shadowing වීඩියෝ: එක් පේළියක් වාදනය කර නවත්වා, එය එලෙසම නැවත කියන්න — එකම වේගය, එකම බර, එකම හැඟීම. සසඳා බැලීමට ඔබේ හඬ පටිගත වේ."
            />
          </p>
          <VideoShadow onlyShadow />
        </div>
      )}
      {tab === "reels" && <ReelFeed reels={reels} />}
    </div>
  );
}

function ReelFeed({ reels }: { reels: Reel[] }) {
  const [level, setLevel] = useState("All");
  const [i, setI] = useState(0);
  const touch = useRef<number | null>(null);
  const levels = useMemo(() => ["All", ...Array.from(new Set(reels.map((r) => r.level)))], [reels]);
  const list = useMemo(() => reels.filter((r) => level === "All" || r.level === level), [reels, level]);
  const r = list[Math.min(i, list.length - 1)];

  const go = (d: number) => setI((x) => (x + d + list.length) % list.length);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") go(1);
      if (e.key === "ArrowUp") go(-1);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });

  if (!r) return null;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {levels.map((l) => (
          <button key={l} className={`chip ${level === l ? "on" : ""}`} onClick={() => { setLevel(l); setI(0); }}>{l}</button>
        ))}
        <button className="chip" onClick={() => setI(Math.floor(Math.random() * list.length))}>🔀 <Tr en="Shuffle" si="අහඹු" /></button>
      </div>
      <div
        className="max-w-md mx-auto relative"
        onTouchStart={(e) => (touch.current = e.touches[0].clientY)}
        onTouchEnd={(e) => {
          if (touch.current === null) return;
          const dy = e.changedTouches[0].clientY - touch.current;
          if (Math.abs(dy) > 70) go(dy < 0 ? 1 : -1);
          touch.current = null;
        }}
      >
        <div className="flex items-center justify-between mb-2 text-sm">
          <span className="chip">{r.level}</span>
          <span style={{ color: "var(--muted)" }}><Tr en="Reel" si="රීල්" /> {i + 1} / {list.length}</span>
        </div>
        <ConversationPlayer key={r.id} title={r.title} si={r.si} lines={r.lines} />
        <div className="flex justify-center gap-4 mt-4">
          <button className="btn3d ghost" onClick={() => go(-1)}>▲ <Tr en="Previous" si="පෙර" /></button>
          <button className="btn3d" onClick={() => go(1)}><Tr en="Next" si="ඊළඟ" /> ▼</button>
        </div>
        <p className="text-center text-xs mt-2" style={{ color: "var(--muted)" }}><Tr en="Swipe up/down or use ↑ ↓ keys" si="ඉහළට/පහළට ස්වයිප් කරන්න හෝ ↑ ↓ යතුරු භාවිතා කරන්න" /></p>
      </div>
    </div>
  );
}
