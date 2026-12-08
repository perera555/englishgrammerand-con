export type Line = { speaker: string; en: string; si: string; gloss: Record<string, string> };
export type Conversation = { id: string; title: string; si: string; lines: Line[] };
export type Book = { n: number; level: string; levelSi: string; title: string; color: string; conversations: Conversation[] };

/**
 * Format:
 * ## English title | Sinhala title
 * Speaker: English sentence || Sinhala sentence || word=gloss; other word=gloss
 */
export function parseBook(n: number, meta: Omit<Book, "n" | "conversations">, raw: string): Book {
  const conversations: Conversation[] = [];
  let cur: Conversation | null = null;
  for (const l of raw.split("\n")) {
    const t = l.trim();
    if (!t) continue;
    if (t.startsWith("## ")) {
      const [title, si] = t.slice(3).split("|").map((s) => s.trim());
      cur = { id: `b${n}c${conversations.length + 1}`, title, si: si ?? "", lines: [] };
      conversations.push(cur);
      continue;
    }
    if (!cur) continue;
    const i = t.indexOf(":");
    const speaker = t.slice(0, i).trim();
    const [en, si, g] = t.slice(i + 1).split("||").map((s) => s.trim());
    const gloss: Record<string, string> = {};
    g?.split(";").forEach((kv) => {
      const [k, v] = kv.split("=");
      if (k?.trim() && v?.trim()) gloss[k.trim()] = v.trim();
    });
    cur.lines.push({ speaker, en, si: si ?? "", gloss });
  }
  return { n, ...meta, conversations };
}
