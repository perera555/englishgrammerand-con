import { PRONOUNS } from "../verbs/engine";

/**
 * Verb "to be" + complement (happy, at home, ready…).
 * Data line format:  english|sinhala
 *   sinhala starting with "*"  → dative subject (මට බඩගිනියි = I am hungry)
 *   sinhala starting with "!"  → identity/origin: negative uses නෙවෙයි instead of නැහැ
 *   sinhala ending with "යි"  → predicate adjective; යි drops in question/negative (උසයි → උසද? / උස නැහැ)
 */
export type BeItem = { en: string; si: string; dat: boolean; ident: boolean };

export function parseBe(...blocks: string[]): BeItem[] {
  const seen = new Set<string>();
  const out: BeItem[] = [];
  for (const block of blocks)
    for (const raw of block.split("\n")) {
      const line = raw.trim();
      if (!line || line.startsWith("#")) continue;
      const [en, siRaw] = line.split("|").map((x) => x.trim());
      if (!en || !siRaw || seen.has(en.toLowerCase())) continue;
      seen.add(en.toLowerCase());
      let si = siRaw;
      const dat = si.startsWith("*");
      if (dat) si = si.slice(1);
      const ident = si.startsWith("!");
      if (ident) si = si.slice(1);
      out.push({ en, si, dat, ident });
    }
  return out;
}

export type BeRow = { pronoun: string; pronounSi: string; cells: { en: string; si: string }[] };

/** "a teacher~teachers" → singular for I/you/he/she/it, plural for we/they */
const pick = (x: string, plural: boolean) => {
  const [sg, pl] = x.split("~");
  return plural && pl ? pl : sg;
};

export const label = (x: string) => x.split("~")[0];

export function buildBe(item: BeItem): BeRow[] {
  const no = item.ident ? "නෙවෙයි" : "නැහැ";
  const noQ = item.ident ? "නෙවෙයිද" : "නැද්ද";
  return PRONOUNS.map((p) => {
    const S = p.en;
    const plural = S === "We" || S === "They";
    const en = pick(item.en, plural);
    const si = pick(item.si, plural);
    const stem = si.endsWith("යි") ? si.slice(0, -2) : si;
    const s = S === "I" ? "I" : S.toLowerCase();
    const B = p.be.charAt(0).toUpperCase() + p.be.slice(1);
    const subj = item.dat ? p.dat : p.si;
    const negQ = S === "I" ? `Am I not ${en}?` : `${p.be === "is" ? "Isn't" : "Aren't"} ${s} ${en}?`;
    return {
      pronoun: S,
      pronounSi: p.si,
      cells: [
        { en: `${S} ${p.be} ${en}.`, si: `${subj} ${si}.` },
        { en: `${B} ${s} ${en}?`, si: `${subj} ${stem}ද?` },
        { en: `${S} ${p.be} not ${en}.`, si: `${subj} ${stem} ${no}.` },
        { en: negQ, si: `${subj} ${stem} ${noQ}?` },
      ],
    };
  });
}
