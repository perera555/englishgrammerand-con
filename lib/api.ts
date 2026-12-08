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

export const SEED_VIDEOS = [
  "https://www.facebook.com/share/r/1AFjMVzSJ5/",
  "https://www.facebook.com/share/r/1KsxsyJAJC/",
  "https://www.facebook.com/reel/1408187951159997",
  "https://www.facebook.com/reel/1480862804231971",
  "https://www.facebook.com/reel/1646263137278649",
  "https://www.facebook.com/reel/1579068970696914",
];
