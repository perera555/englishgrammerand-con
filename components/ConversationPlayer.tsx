"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Tr from "./Tr";
import { speak, stopSpeaking, ttsSupported } from "@/lib/speech";

const noop = () => () => {};

export type PlayerLine = {
  speaker: string;
  en: string;
  si: string;
  gloss: Record<string, string>;
  start?: number; // seconds, for timed videos
};

type Kind = "none" | "youtube" | "mp4" | "facebook";

export function videoKind(url?: string): Kind {
  if (!url) return "none";
  if (/youtube\.com|youtu\.be/.test(url)) return "youtube";
  if (/facebook\.com|fb\.watch/.test(url)) return "facebook";
  if (/\.(mp4|webm|ogg|m3u8)(\?|$)/i.test(url)) return "mp4";
  return "none";
}

/** Facebook's own embedded player for a reel/video link. Share links (facebook.com/share/…, fb.watch) can't be embedded. */
export function facebookEmbed(url: string, wide = false) {
  return /facebook\.com\/share\/|fb\.watch\//i.test(url)
    ? null
    : `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false&width=${wide ? 640 : 380}`;
}

function youtubeId(url: string) {
  const m = url.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/);
  return m?.[1] ?? "";
}

const clean = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}'-]/gu, "");

/** Split an English line into display groups, merging multi-word gloss keys. */
function groups(line: PlayerLine) {
  const tokens = line.en.split(/\s+/).filter(Boolean);
  const keys = Object.keys(line.gloss).map((k) => ({ k, parts: k.split(/\s+/).map(clean) }));
  const out: { text: string; gloss?: string; from: number; to: number }[] = [];
  let i = 0;
  while (i < tokens.length) {
    let best: { k: string; n: number } | null = null;
    for (const { k, parts } of keys) {
      if (parts.length && parts.every((p, j) => clean(tokens[i + j] ?? "") === p)) {
        if (!best || parts.length > best.n) best = { k, n: parts.length };
      }
    }
    const n = best?.n ?? 1;
    out.push({ text: tokens.slice(i, i + n).join(" "), gloss: best ? line.gloss[best.k] : undefined, from: i, to: i + n - 1 });
    i += n;
  }
  return { tokens, out };
}

/* ---------- minimal YouTube IFrame API typing ---------- */
type YTPlayer = {
  getCurrentTime(): number;
  getDuration(): number;
  seekTo(s: number, allow: boolean): void;
  playVideo(): void;
  pauseVideo(): void;
  getPlayerState(): number;
  destroy(): void;
};
declare global {
  interface Window {
    YT?: { Player: new (el: HTMLElement, o: object) => YTPlayer };
    onYouTubeIframeAPIReady?: () => void;
  }
}
function loadYT(): Promise<void> {
  return new Promise((res) => {
    if (window.YT?.Player) return res();
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      res();
    };
    if (!document.getElementById("yt-api")) {
      const s = document.createElement("script");
      s.id = "yt-api";
      s.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(s);
    }
  });
}

export default function ConversationPlayer({
  title,
  si,
  lines,
  videoUrl,
  compact = false,
  wide = false,
  onComplete,
}: {
  title: string;
  si?: string;
  lines: PlayerLine[];
  videoUrl?: string;
  compact?: boolean;
  /** landscape (16:9) Facebook video instead of a tall reel */
  wide?: boolean;
  onComplete?: () => void;
}) {
  const kind = videoKind(videoUrl);
  const timed = (kind === "youtube" || kind === "mp4") && lines.some((l) => typeof l.start === "number");
  const [active, setActive] = useState(-1);
  const [word, setWord] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [showSi, setShowSi] = useState(true);
  const [rate, setRate] = useState(0.95);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const ytBox = useRef<HTMLDivElement>(null);
  const yt = useRef<YTPlayer | null>(null);
  const playingRef = useRef(false);
  const lineRefs = useRef<(HTMLDivElement | null)[]>([]);
  const parsed = useMemo(() => lines.map(groups), [lines]);

  /* ---------- TTS mode ---------- */
  const speakFrom = useCallback(
    (idx: number) => {
      if (idx >= lines.length) {
        playingRef.current = false;
        setPlaying(false);
        setActive(-1);
        setWord(-1);
        onComplete?.();
        return;
      }
      setActive(idx);
      setWord(0);
      const line = lines[idx];
      const speakers = Array.from(new Set(lines.map((l) => l.speaker)));
      const starts: number[] = [];
      let pos = 0;
      for (const t of line.en.split(/\s+/)) {
        const at = line.en.indexOf(t, pos);
        starts.push(at);
        pos = at + t.length;
      }
      speak(line.en, {
        variant: Math.max(0, speakers.indexOf(line.speaker)),
        rate,
        onWord: (ci) => {
          let w = 0;
          for (let i = 0; i < starts.length; i++) if (starts[i] <= ci) w = i;
          setWord(w);
        },
        onEnd: () => {
          if (playingRef.current) setTimeout(() => playingRef.current && speakFrom(idx + 1), 450);
        },
      });
    },
    [lines, rate, onComplete],
  );

  const ttsPlay = (from = active < 0 ? 0 : active) => {
    stopSpeaking();
    playingRef.current = true;
    setPlaying(true);
    speakFrom(from);
  };
  const ttsPause = () => {
    playingRef.current = false;
    setPlaying(false);
    stopSpeaking();
  };

  useEffect(() => () => stopSpeaking(), []);

  /* ---------- YouTube ---------- */
  useEffect(() => {
    if (kind !== "youtube" || !ytBox.current) return;
    let alive = true;
    const el = document.createElement("div");
    ytBox.current.innerHTML = "";
    ytBox.current.appendChild(el);
    loadYT().then(() => {
      if (!alive || !window.YT) return;
      yt.current = new window.YT.Player(el, {
        videoId: youtubeId(videoUrl!),
        width: "100%",
        height: "100%",
        playerVars: { playsinline: 1, rel: 0, modestbranding: 1 },
        events: {
          onStateChange: (e: { data: number }) => setPlaying(e.data === 1),
        },
      });
    });
    return () => {
      alive = false;
      yt.current?.destroy?.();
      yt.current = null;
    };
  }, [kind, videoUrl]);

  /* ---------- time sync for timed videos ---------- */
  useEffect(() => {
    if (kind !== "youtube" && kind !== "mp4") return;
    const id = setInterval(() => {
      let t = 0,
        d = 0;
      if (kind === "mp4" && videoRef.current) {
        t = videoRef.current.currentTime;
        d = videoRef.current.duration || 0;
      } else if (kind === "youtube" && yt.current?.getCurrentTime) {
        t = yt.current.getCurrentTime();
        d = yt.current.getDuration();
      }
      setTime(t);
      setDuration(d);
      if (!timed) return;
      let a = -1;
      lines.forEach((l, i) => {
        if ((l.start ?? Infinity) <= t) a = i;
      });
      setActive(a);
      if (a >= 0) {
        const s = lines[a].start ?? 0;
        const e = lines[a + 1]?.start ?? d ?? s + 3;
        const n = parsed[a].tokens.length;
        setWord(Math.min(n - 1, Math.floor(((t - s) / Math.max(0.5, e - s)) * n)));
      }
    }, 200);
    return () => clearInterval(id);
  }, [kind, timed, lines, parsed]);

  useEffect(() => {
    if (active >= 0) lineRefs.current[active]?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [active]);

  /* ---------- unified controls ---------- */
  const isVideoClock = kind === "youtube" || kind === "mp4";
  const toggle = () => {
    if (kind === "mp4" && videoRef.current) {
      if (videoRef.current.paused) videoRef.current.play();
      else videoRef.current.pause();
      return;
    }
    if (kind === "youtube" && yt.current) {
      if (yt.current.getPlayerState() === 1) yt.current.pauseVideo();
      else yt.current.playVideo();
      return;
    }
    if (playing) ttsPause();
    else ttsPlay();
  };
  const jump = (delta: number) => {
    if (kind === "mp4" && videoRef.current) {
      videoRef.current.currentTime = Math.max(0, videoRef.current.currentTime + delta);
      return;
    }
    if (kind === "youtube" && yt.current) {
      yt.current.seekTo(Math.max(0, yt.current.getCurrentTime() + delta), true);
      return;
    }
    const next = Math.min(lines.length - 1, Math.max(0, (active < 0 ? 0 : active) + (delta > 0 ? 1 : -1)));
    if (playing) ttsPlay(next);
    else setActive(next);
  };
  const seek = (v: number) => {
    if (kind === "mp4" && videoRef.current) videoRef.current.currentTime = v;
    else if (kind === "youtube" && yt.current) yt.current.seekTo(v, true);
    else {
      const idx = Math.round(v);
      if (playing) ttsPlay(idx);
      else setActive(idx);
    }
  };
  const clickLine = (i: number) => {
    if (timed && lines[i].start !== undefined) {
      seek(lines[i].start!);
      return;
    }
    if (isVideoClock) {
      // untimed transcript under a video: just read that line
      stopSpeaking();
      setActive(i);
      speak(lines[i].en, { rate, onEnd: () => setWord(-1) });
      return;
    }
    ttsPlay(i);
  };

  // server render assumes voice works, so the first browser render matches (no hydration error)
  const canSpeak = useSyncExternalStore(noop, ttsSupported, () => true);
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const progressMax = isVideoClock ? duration || 1 : Math.max(1, lines.length - 1);
  const progressVal = isVideoClock ? time : Math.max(0, active);

  return (
    <div className="card3d overflow-hidden">
      {/* ---- Video area ---- */}
      {kind === "mp4" && (
        <video
          ref={videoRef}
          src={videoUrl}
          playsInline
          className="w-full aspect-video bg-black"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => onComplete?.()}
        />
      )}
      {kind === "youtube" && <div ref={ytBox} className="w-full aspect-video bg-black [&>*]:w-full [&>*]:h-full" />}
      {kind === "facebook" && (
        <div className="w-full bg-black flex flex-col items-center">
          {facebookEmbed(videoUrl!) ? (
            <iframe
              title={title}
              src={facebookEmbed(videoUrl!, wide)!}
              className={wide ? "w-full" : "w-full max-w-[420px]"}
              style={{ aspectRatio: wide ? "16 / 9" : "9 / 16", border: 0 }}
              allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : (
            <p className="text-center text-sm text-white p-6">
              <Tr en="This Facebook share link can't play here." si="මෙම Facebook share සබැඳිය මෙහි වාදනය කළ නොහැක." />
            </p>
          )}
          <a href={videoUrl} target="_blank" rel="noreferrer" className="btn3d sm ghost my-2">
            <Tr en="Open on Facebook ↗" si="Facebook හි විවෘත කරන්න ↗" />
          </a>
        </div>
      )}
      {kind === "none" && !compact && (
        <div className="relative h-40 flex items-center justify-center overflow-hidden" style={{ background: "linear-gradient(135deg,var(--primary),var(--accent))", color: "#fff" }}>
          <div className="orb" style={{ width: 120, height: 120, left: "10%", top: "10%", background: "radial-gradient(circle,#a78bfa,transparent 70%)" }} />
          <div className="orb" style={{ width: 90, height: 90, right: "12%", bottom: "5%", background: "radial-gradient(circle,#22d3ee,transparent 70%)", animationDelay: "1s" }} />
          <div className="text-center relative">
            <div className="text-4xl">🎧</div>
            <div className="font-bold text-lg">{title}</div>
            {si && <div className="si text-sm opacity-80">{si}</div>}
          </div>
        </div>
      )}

      {/* ---- Toolbar ---- */}
      <div className="flex flex-wrap items-center gap-2 px-4 pt-3 no-print">
        {compact && <div className="font-bold mr-auto">{title} {si && <span className="si text-sm opacity-70">· {si}</span>}</div>}
        <button className={`chip ${showSi ? "on" : ""}`} onClick={() => setShowSi((s) => !s)}>සිංහල</button>
        {!isVideoClock && (
          <select className="chip" value={rate} onChange={(e) => setRate(Number(e.target.value))} aria-label="Speed">
            <option value={0.7}>0.7×</option>
            <option value={0.85}>0.85×</option>
            <option value={0.95}>1×</option>
            <option value={1.15}>1.2×</option>
          </select>
        )}
        {!canSpeak && !isVideoClock && <span className="text-xs" style={{ color: "var(--muted)" }}><Tr en="Voice not supported in this browser" si="මෙම බ්‍රව්සරයේ හඬ සහාය නැත" /></span>}
      </div>

      {/* ---- Transcript ---- */}
      <div className={`px-3 py-3 space-y-1 overflow-y-auto ${compact ? "max-h-[46vh]" : "max-h-[60vh]"}`}>
        {lines.map((l, i) => {
          const { out } = parsed[i];
          return (
            <div key={i} ref={(el) => { lineRefs.current[i] = el; }} className={`player-line ${active === i ? "active" : ""}`} onClick={() => clickLine(i)}>
              <div className="text-xs font-semibold mb-1" style={{ color: "var(--accent)" }}>{l.speaker}</div>
              <div className="leading-snug">
                {out.map((g, gi) => (
                  <span key={gi} className="word">
                    <span className={`w ${active === i && word >= g.from && word <= g.to ? "now" : ""}`}>{g.text}</span>
                    {g.gloss && <span className="g si">{g.gloss}</span>}
                  </span>
                ))}
              </div>
              {showSi && l.si && <div className="si si-line">{l.si}</div>}
            </div>
          );
        })}
        {!lines.length && <p className="text-center py-6" style={{ color: "var(--muted)" }}><Tr en="Transcript coming soon." si="පිටපත ළඟදීම." /></p>}
      </div>

      {/* ---- Controls ---- */}
      <div className="px-4 pb-4 no-print">
        <input
          type="range"
          min={0}
          max={progressMax}
          step={isVideoClock ? 0.1 : 1}
          value={progressVal}
          onChange={(e) => seek(Number(e.target.value))}
          className="w-full" style={{ accentColor: "var(--primary)" }}
          aria-label="Progress"
        />
        <div className="flex items-center justify-between text-xs" style={{ color: "var(--muted)" }}>
          <span>{isVideoClock ? fmt(time) : `${Math.max(0, active) + 1} / ${lines.length}`}</span>
          <span>{isVideoClock ? `-${fmt(Math.max(0, duration - time))}` : ""}</span>
        </div>
        <div className="flex items-center justify-center gap-6 mt-2">
          <button className="btn3d ghost" onClick={() => jump(-10)} aria-label="Back">⟲ 10</button>
          <button className="btn3d" style={{ width: 64, height: 64, borderRadius: 999, fontSize: 24 }} onClick={toggle} aria-label={playing ? "Pause" : "Play"}>
            {playing ? "❚❚" : "▶"}
          </button>
          <button className="btn3d ghost" onClick={() => jump(10)} aria-label="Forward">10 ⟳</button>
        </div>
      </div>
    </div>
  );
}
