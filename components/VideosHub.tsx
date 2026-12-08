"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import ConversationPlayer, { videoKind, type PlayerLine } from "./ConversationPlayer";

type Video = { id: number; title: string; level: string; url: string; transcript: PlayerLine[] };
export type Reel = { id: string; title: string; si: string; level: string; color: string; lines: PlayerLine[] };

export default function VideosHub({ reels }: { reels: Reel[] }) {
  const [tab, setTab] = useState<"real" | "reels">("real");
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
      <header className="flex flex-wrap items-end gap-4">
        <div>
          <h1 className="title-3d text-4xl">Conversation Videos</h1>
          <p className="si" style={{ color: "var(--muted)" }}>සැබෑ සංවාද වීඩියෝ සහ රීල්ස් — වචන තේරුම් සහ සිංහල පරිවර්තනය සමඟ</p>
        </div>
        <div className="ml-auto flex gap-2">
          <button className={`chip ${tab === "real" ? "on" : ""}`} onClick={() => setTab("real")}>🎬 Real Videos</button>
          <button className={`chip ${tab === "reels" ? "on" : ""}`} onClick={() => setTab("reels")}>📱 Practice Reels ({reels.length})</button>
        </div>
      </header>

      {tab === "real" && (
        <>
          {error && <div className="card3d p-4" style={{ color: "#fca5a5" }}>{error}</div>}
          {!videos && !error && <div className="card3d p-6 animate-pulse">Loading videos…</div>}
          {open ? (
            <div className="max-w-xl mx-auto space-y-3">
              <button className="btn3d ghost sm" onClick={() => setOpen(null)}>← All videos</button>
              <ConversationPlayer key={open.id} title={open.title} lines={open.transcript ?? []} videoUrl={open.url} />
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {videos?.map((v) => (
                <button key={v.id} onClick={() => setOpen(v)} className="scene text-left">
                  <div className="card3d overflow-hidden hover:-translate-y-1" style={{ aspectRatio: "9/14" }}>
                    <div className="h-full flex flex-col justify-end p-4 relative" style={{ background: "linear-gradient(160deg,#1e3a8a,#0f172a 60%,#7c2d12)" }}>
                      <div className="absolute inset-0 grid place-items-center text-6xl opacity-80">▶</div>
                      <span className="chip mb-2 self-start">{videoKind(v.url) === "facebook" ? "Facebook" : videoKind(v.url) === "youtube" ? "YouTube" : "Video"} · {v.level}</span>
                      <div className="font-bold relative">{v.title}</div>
                      <div className="text-xs relative" style={{ color: "var(--muted)" }}>{v.transcript?.length ? `${v.transcript.length} lines · synced transcript` : "Transcript coming soon"}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            Admins can add more real videos (Facebook reels, YouTube or MP4) with a timed transcript from the Admin panel.
          </p>
        </>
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
        <button className="chip" onClick={() => setI(Math.floor(Math.random() * list.length))}>🔀 Shuffle</button>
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
          <span className="chip" style={{ background: `${r.color}33`, borderColor: r.color }}>{r.level}</span>
          <span style={{ color: "var(--muted)" }}>Reel {i + 1} / {list.length}</span>
        </div>
        <ConversationPlayer key={r.id} title={r.title} si={r.si} lines={r.lines} />
        <div className="flex justify-center gap-4 mt-4">
          <button className="btn3d ghost" onClick={() => go(-1)}>▲ Previous reel</button>
          <button className="btn3d" onClick={() => go(1)}>Next reel ▼</button>
        </div>
        <p className="text-center text-xs mt-2" style={{ color: "var(--muted)" }}>Swipe up/down or use ↑ ↓ keys</p>
      </div>
    </div>
  );
}
