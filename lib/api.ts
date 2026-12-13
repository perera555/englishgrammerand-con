import "server-only";

export function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "cache-control": "no-store" } });
}

export function dbError(e: unknown) {
  const msg = e instanceof Error ? e.message : String(e);
  if (/DATABASE_URL/.test(msg)) return json({ error: "Database is not connected yet. Set DATABASE_URL." }, 503);
  console.error(e);
  return json({ error: "Database error. Please try again." }, 500);
}

export async function body<T>(req: Request): Promise<Partial<T>> {
  try {
    return (await req.json()) as Partial<T>;
  } catch {
    return {};
  }
}

export type TranscriptLine = { start?: number; speaker: string; en: string; si: string; gloss: Record<string, string> };

/** "0:05 | Speaker | English | Sinhala | word=gloss; word2=gloss2" per line */
export function parseTranscript(text: string): TranscriptLine[] {
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const p = l.split("|").map((s) => s.trim());
      let start: number | undefined;
      if (/^\d+(:\d{1,2})?(\.\d+)?$/.test(p[0] ?? "")) {
        const t = p.shift()!;
        const [a, b] = t.split(":");
        start = b !== undefined ? Number(a) * 60 + Number(b) : Number(a);
      }
      const [speaker = "", en = "", si = "", g = ""] = p.length >= 3 ? p : ["", p[0] ?? "", p[1] ?? "", ""];
      const gloss: Record<string, string> = {};
      g.split(";").forEach((kv) => {
        const [k, v] = kv.split("=");
        if (k?.trim() && v?.trim()) gloss[k.trim()] = v.trim();
      });
      return { start, speaker, en, si, gloss };
    })
    .filter((l) => l.en);
}

export function transcriptToText(lines: TranscriptLine[]) {
  return lines
    .map((l) => {
      const t = l.start !== undefined ? `${Math.floor(l.start / 60)}:${String(Math.round(l.start % 60)).padStart(2, "0")} | ` : "";
      const g = Object.entries(l.gloss ?? {}).map(([k, v]) => `${k}=${v}`).join("; ");
      return `${t}${l.speaker} | ${l.en} | ${l.si}${g ? ` | ${g}` : ""}`;
    })
    .join("\n");
}

/**
 * Built-in real-conversation reels (embedded with Facebook's own player; the videos stay on Facebook).
 * `shadow: true` = made for shadowing (listen and repeat line by line) — listed under "Shadow English".
 * `wide: true` = a landscape (16:9) video instead of a tall reel.
 */
export type SeedVideo = { title: string; si: string; level: string; creator: string; url: string; shadow?: boolean; wide?: boolean };
const reel = (id: string) => `https://www.facebook.com/reel/${id}`;
export const SEED_VIDEOS: SeedVideo[] = [
  // ---- Real conversations: Beginner → Intermediate ----
  { title: "How to ask a stranger to take your photo", si: "නාඳුනන කෙනෙකුගෙන් ඡායාරූපයක් ගන්න ඉල්ලන හැටි", level: "Beginner", creator: "Abjad Course", url: reel("1408187951159997") },
  { title: "Taking a taxi: “Where to?”", si: "ටැක්සියක් ගැනීම: “කොහෙටද?”", level: "Beginner", creator: "EduSpark", url: reel("1556709239826798") },
  { title: "Returning shoes to a store", si: "සපත්තු කඩයට ආපසු දීම", level: "Beginner", creator: "EduSpark", url: reel("2423312895105915") },
  { title: "Asking for directions to the subway", si: "දුම්රිය ස්ථානයට යන මග විමසීම", level: "Beginner", creator: "EduSpark", url: reel("2076963442943064") },
  { title: "Asking for help: “I think that man is following me”", si: "උදව් ඉල්ලීම: “මට හිතෙනවා අර මිනිහා මා පසුපස එනවා”", level: "Elementary", creator: "EduSpark", url: reel("2151074469167595") },
  { title: "Hotel guest panics: “Please help me!”", si: "හෝටල් අමුත්තා කලබල වෙයි: “කරුණාකර මට උදව් කරන්න!”", level: "Elementary", creator: "Abjad Course", url: reel("1579068970696914") },
  { title: "Final boarding call: airport announcement", si: "අවසන් ගොඩවීමේ ඇමතුම: ගුවන්තොටුපළ නිවේදනය", level: "Elementary", creator: "English Buddies Together", url: reel("1162600139843966") },
  { title: "At the post office", si: "තැපැල් කාර්යාලයේදී", level: "Elementary", creator: "Zinda", url: reel("1166568983022462"), wide: true },
  { title: "Can you get Friday off at the last minute?", si: "අන්තිම මොහොතේ සිකුරාදා නිවාඩු ගන්න පුළුවන්ද?", level: "Intermediate", creator: "English Unleashed Podcast", url: reel("1147549847713517"), wide: true },
  { title: "“Flaky” — meaning and example", si: "“Flaky” — තේරුම සහ උදාහරණය", level: "Intermediate", creator: "Learn English with Kevin", url: reel("1863743268102724") },
  { title: "U.S. citizenship test: could you pass?", si: "ඇමරිකානු පුරවැසිභාව පරීක්ෂණය: ඔබට සමත් විය හැකිද?", level: "Intermediate", creator: "Immigration TV", url: reel("1659628382334377") },
  { title: "If you want to change your life, you need clarity", si: "ඔබේ ජීවිතය වෙනස් කරන්න නම්, ඔබට පැහැදිලි බවක් අවශ්‍යයි", level: "Intermediate", creator: "bright0gioitienganh", url: reel("1646263137278649") },
  // ---- Shadow English: made to listen and repeat line by line ----
  { title: "Excuse me, is this the bus to downtown?", si: "සමාවෙන්න, මේ බස් එක නගරයට යනවාද?", level: "Beginner", creator: "Shadowing English", url: reel("1480862804231971"), shadow: true },
  { title: "At the clinic: checking in for an appointment", si: "සායනයේදී: වෙන් කළ වේලාවට පැමිණි බව පැවසීම", level: "Beginner", creator: "mary1134", url: reel("3207344832792451"), shadow: true },
  { title: "“Hey, don't litter!”", si: "“ඒයි, කුණු දාන්න එපා!”", level: "Beginner", creator: "mary1134", url: reel("1408668697915802"), shadow: true },
  { title: "“Don't touch my stuff!”", si: "“මගේ දේවල් අල්ලන්න එපා!”", level: "Beginner", creator: "mary1134", url: reel("2354971698597248"), shadow: true },
];
/** Old share links that Facebook's player can't embed, and the reels they open. */
const SHARE_TO_REEL: Record<string, string> = {
  "https://www.facebook.com/share/r/1AFjMVzSJ5/": "https://www.facebook.com/reel/1408187951159997",
  "https://www.facebook.com/share/r/1KsxsyJAJC/": "https://www.facebook.com/reel/1480862804231971",
};
export const fixVideoUrl = (url: string) => SHARE_TO_REEL[url] ?? url;

/** facebook.com/share/... and fb.watch links can't be embedded; they must be the full reel/video link. */
export const isFacebookShareLink = (url: string) => /facebook\.com\/share\/|fb\.watch\//i.test(url);
