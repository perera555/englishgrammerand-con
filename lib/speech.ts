"use client";

let voicesCache: SpeechSynthesisVoice[] = [];

function loadVoices() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
  const v = window.speechSynthesis.getVoices();
  if (v.length) voicesCache = v;
  return voicesCache;
}
if (typeof window !== "undefined" && "speechSynthesis" in window) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

export function ttsSupported() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

/** Pick an English voice; `variant` alternates speakers (0 / 1). */
export function englishVoice(variant = 0) {
  const all = loadVoices().filter((v) => v.lang.toLowerCase().startsWith("en"));
  if (!all.length) return undefined;
  const female = all.filter((v) => /female|samantha|zira|susan|karen|victoria|aria|jenny|libby|sonia|google uk english female/i.test(v.name));
  const male = all.filter((v) => /male|daniel|david|mark|guy|ryan|george|alex|fred|google uk english male/i.test(v.name) && !/female/i.test(v.name));
  if (variant % 2 === 1 && male.length) return male[0];
  if (variant % 2 === 0 && female.length) return female[0];
  return all[variant % all.length];
}

export type SpeakOpts = {
  variant?: number;
  rate?: number;
  onWord?: (charIndex: number) => void;
  onEnd?: () => void;
};

export function speak(text: string, opts: SpeakOpts = {}) {
  if (!ttsSupported()) {
    opts.onEnd?.();
    return;
  }
  const u = new SpeechSynthesisUtterance(text);
  const voice = englishVoice(opts.variant ?? 0);
  if (voice) u.voice = voice;
  u.lang = voice?.lang ?? "en-US";
  u.rate = opts.rate ?? 0.95;
  u.onboundary = (e) => {
    if (e.name === "word" || e.charIndex !== undefined) opts.onWord?.(e.charIndex);
  };
  u.onend = () => opts.onEnd?.();
  u.onerror = () => opts.onEnd?.();
  window.speechSynthesis.speak(u);
}

export function stopSpeaking() {
  if (ttsSupported()) window.speechSynthesis.cancel();
}
