"use client";

/* ---------- Speech recognition (Chrome, Edge, Android Chrome, Safari 14.1+) ---------- */

type RecResult = { transcript: string };
type RecEvent = { results: ArrayLike<ArrayLike<RecResult> & { isFinal: boolean }> };
type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((e: RecEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type RecCtor = new () => Recognition;

function recCtor(): RecCtor | undefined {
  if (typeof window === "undefined") return undefined;
  const w = window as unknown as { SpeechRecognition?: RecCtor; webkitSpeechRecognition?: RecCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}
export const recognitionSupported = () => !!recCtor();

export type Listening = { stop: () => void };

/**
 * Listen once. `onText` gets live text while speaking; `onDone` gets every alternative heard
 * (best first) when the speaker stops, or an error code: not-allowed, network, no-speech…
 */
export function listen(opts: { onText?: (t: string) => void; onDone: (alternatives: string[], error?: string) => void }): Listening {
  const Ctor = recCtor();
  if (!Ctor) {
    opts.onDone([], "unsupported");
    return { stop: () => {} };
  }
  const rec = new Ctor();
  rec.lang = "en-US";
  rec.interimResults = true;
  rec.continuous = false;
  rec.maxAlternatives = 3;
  let alts: string[] = [];
  let error: string | undefined;
  let finished = false;
  rec.onresult = (e) => {
    const parts: string[] = [];
    for (let i = 0; i < e.results.length; i++) parts.push(e.results[i][0].transcript);
    opts.onText?.(parts.join(" "));
    const last = e.results[e.results.length - 1];
    if (last.isFinal) {
      const a: string[] = [];
      for (let j = 0; j < last.length; j++) a.push([...parts.slice(0, -1), last[j].transcript].join(" "));
      alts = a;
    }
  };
  rec.onerror = (e) => (error = e.error);
  rec.onend = () => {
    if (finished) return;
    finished = true;
    opts.onDone(alts, alts.length ? undefined : error ?? "no-speech");
  };
  try {
    rec.start();
  } catch {
    opts.onDone([], "busy");
  }
  return { stop: () => rec.stop() };
}

/* ---------- Microphone recorder (to hear yourself) ---------- */

export type Recording = { stop: () => Promise<string | null> };

export async function record(): Promise<Recording> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const chunks: Blob[] = [];
  const mr = new MediaRecorder(stream);
  mr.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  mr.start();
  return {
    stop: () =>
      new Promise((resolve) => {
        if (mr.state === "inactive") return resolve(null);
        mr.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
          resolve(chunks.length ? URL.createObjectURL(new Blob(chunks, { type: mr.mimeType })) : null);
        };
        mr.stop();
      }),
  };
}
export const recorderSupported = () => typeof window !== "undefined" && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== "undefined";

/* ---------- Scoring: which words of the sentence were said ---------- */

const CONTRACTIONS: Record<string, string> = {
  "i'm": "i am", "you're": "you are", "we're": "we are", "they're": "they are", "he's": "he is", "she's": "she is",
  "it's": "it is", "that's": "that is", "there's": "there is", "what's": "what is", "where's": "where is", "who's": "who is",
  "let's": "let us", "i've": "i have", "you've": "you have", "we've": "we have", "they've": "they have",
  "i'll": "i will", "you'll": "you will", "we'll": "we will", "they'll": "they will", "he'll": "he will", "she'll": "she will", "it'll": "it will",
  "i'd": "i would", "you'd": "you would", "we'd": "we would", "they'd": "they would", "he'd": "he would", "she'd": "she would",
  "don't": "do not", "doesn't": "does not", "didn't": "did not", "can't": "can not", "cannot": "can not", "won't": "will not",
  "isn't": "is not", "aren't": "are not", "wasn't": "was not", "weren't": "were not", "haven't": "have not", "hasn't": "has not",
  "hadn't": "had not", "wouldn't": "would not", "shouldn't": "should not", "couldn't": "could not", "mustn't": "must not",
  "gonna": "going to", "wanna": "want to", "ok": "okay",
};
const NUMBERS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];

/** lower-case words with contractions expanded and small numbers spelled out */
export function words(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^a-z0-9'\s-]/g, " ")
    .split(/[\s-]+/)
    .filter(Boolean)
    .flatMap((w) => {
      if (CONTRACTIONS[w]) return CONTRACTIONS[w].split(" ");
      if (/^\d+$/.test(w) && Number(w) <= 20) return [NUMBERS[Number(w)]];
      return [w.replace(/'s$/, "").replace(/'/g, "")];
    });
}

/** Display words of the target with whether each one was heard, plus a 0–100 score. */
export function scoreSpeech(target: string, heard: string): { score: number; marks: { word: string; ok: boolean }[] } {
  const display = target.split(/\s+/).filter(Boolean);
  // each display word maps to 1+ normalised words ("I'm" -> i, am)
  const groups = display.map((w) => words(w));
  const t = groups.flat();
  // the recogniser often splits compounds ("down town" for "downtown"): join them back
  const tset = new Set(t);
  const raw = words(heard);
  const h: string[] = [];
  for (let j = 0; j < raw.length; j++) {
    if (j + 1 < raw.length && !tset.has(raw[j]) && tset.has(raw[j] + raw[j + 1])) h.push(raw[j] + raw[++j]);
    else h.push(raw[j]);
  }
  // longest common subsequence between target and heard words
  const dp = Array.from({ length: t.length + 1 }, () => new Array<number>(h.length + 1).fill(0));
  for (let i = t.length - 1; i >= 0; i--)
    for (let j = h.length - 1; j >= 0; j--) dp[i][j] = t[i] === h[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const hit = new Array<boolean>(t.length).fill(false);
  for (let i = 0, j = 0; i < t.length && j < h.length; ) {
    if (t[i] === h[j]) {
      hit[i] = true;
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }
  let k = 0;
  const marks = display.map((word, gi) => {
    const n = groups[gi].length;
    const ok = n === 0 || hit.slice(k, k + n).every(Boolean);
    k += n;
    return { word, ok };
  });
  const total = t.length || 1;
  return { score: Math.round((hit.filter(Boolean).length / total) * 100), marks };
}

/** Best score over the recogniser's alternatives */
export function bestScore(target: string, alternatives: string[]) {
  let best = { heard: alternatives[0] ?? "", ...scoreSpeech(target, alternatives[0] ?? "") };
  for (const a of alternatives.slice(1)) {
    const s = scoreSpeech(target, a);
    if (s.score > best.score) best = { heard: a, ...s };
  }
  return best;
}

/* ---------- Progress (saved on this device) ---------- */

const KEY = "em-shadow";
export function loadScores(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}");
  } catch {
    return {};
  }
}
export function saveScore(id: string, score: number) {
  const all = loadScores();
  if (score > (all[id] ?? -1)) {
    all[id] = score;
    localStorage.setItem(KEY, JSON.stringify(all));
  }
  return all;
}

export const errorText: Record<string, [string, string]> = {
  "not-allowed": ["Microphone blocked. Allow the microphone in the address bar and try again.", "මයික්‍රෆෝනය අවහිර කර ඇත. ලිපින තීරුවෙන් මයික්‍රෆෝනයට ඉඩ දී නැවත උත්සාහ කරන්න."],
  "service-not-allowed": ["Microphone blocked. Allow the microphone in the address bar and try again.", "මයික්‍රෆෝනය අවහිර කර ඇත. ලිපින තීරුවෙන් මයික්‍රෆෝනයට ඉඩ දී නැවත උත්සාහ කරන්න."],
  network: ["Speech checking needs an internet connection.", "කථනය පරීක්ෂා කිරීමට අන්තර්ජාල සම්බන්ධතාවය අවශ්‍යයි."],
  "no-speech": ["I didn't hear anything. Speak a little louder and try again.", "කිසිවක් ඇසුණේ නැහැ. ටිකක් හයියෙන් කතා කර නැවත උත්සාහ කරන්න."],
  "audio-capture": ["No microphone found.", "මයික්‍රෆෝනයක් හමු නොවීය."],
  unsupported: ["This browser can't check speech. Use Chrome or Edge — you can still record and listen to yourself.", "මෙම බ්‍රව්සරයට කථනය පරීක්ෂා කළ නොහැක. Chrome හෝ Edge භාවිත කරන්න — ඔබට තවමත් පටිගත කර සවන් දිය හැක."],
  busy: ["The microphone is busy. Try again.", "මයික්‍රෆෝනය කාර්යබහුලයි. නැවත උත්සාහ කරන්න."],
};
