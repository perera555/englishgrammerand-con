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

type Pr = (typeof PRONOUNS)[number];
const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);

/**
 * "be" in 9 tenses, each with 4 forms: I am sad → I was sad → I have been sad → I had been sad → …
 * en(p, s, x) gives [positive, question, negative, negative question];
 * si gives the Sinhala ending after the word: [stay-type (සතුටින් හිටියා), become-type for මට… / identity (බඩගිනි වුණා)]
 */
export const BE_TENSES: {
  id: "ps" | "pa" | "pp" | "pap" | "fu" | "fup" | "gt" | "ca" | "sh";
  name: string;
  si: string;
  formula: string;
  en: (p: Pr, S: string, s: string, x: string) => [string, string, string, string];
  stay?: [string, string, string, string];
  become?: [string, string, string, string];
}[] = [
  {
    id: "ps", name: "Present", si: "වර්තමාන", formula: "S + am / is / are + …",
    en: (p, S, s, x) => [`${S} ${p.be} ${x}.`, `${cap(p.be)} ${s} ${x}?`, `${S} ${p.be} not ${x}.`, S === "I" ? `Am I not ${x}?` : `${p.be === "is" ? "Isn't" : "Aren't"} ${s} ${x}?`],
  },
  {
    id: "pa", name: "Past", si: "අතීත", formula: "S + was / were + …",
    en: (p, S, s, x) => [`${S} ${p.was} ${x}.`, `${cap(p.was)} ${s} ${x}?`, `${S} ${p.was} not ${x}.`, `${p.was === "was" ? "Wasn't" : "Weren't"} ${s} ${x}?`],
    stay: ["හිටියා.", "හිටියාද?", "හිටියේ නැහැ.", "හිටියේ නැද්ද?"],
    become: ["වුණා.", "වුණාද?", "වුණේ නැහැ.", "වුණේ නැද්ද?"],
  },
  {
    id: "pp", name: "Present Perfect", si: "පූර්ණ වර්තමාන", formula: "S + have / has been + …",
    en: (p, S, s, x) => [`${S} ${p.have} been ${x}.`, `${cap(p.have)} ${s} been ${x}?`, `${S} ${p.have} not been ${x}.`, `${p.have === "has" ? "Hasn't" : "Haven't"} ${s} been ${x}?`],
    stay: ["ඉඳලා තියෙනවා.", "ඉඳලා තියෙනවාද?", "ඉඳලා නැහැ.", "ඉඳලා නැද්ද?"],
    become: ["වෙලා තියෙනවා.", "වෙලා තියෙනවාද?", "වෙලා නැහැ.", "වෙලා නැද්ද?"],
  },
  {
    id: "pap", name: "Past Perfect", si: "පූර්ණ අතීත", formula: "S + had been + …",
    en: (_, S, s, x) => [`${S} had been ${x}.`, `Had ${s} been ${x}?`, `${S} had not been ${x}.`, `Hadn't ${s} been ${x}?`],
    stay: ["ඉඳලා තිබුණා.", "ඉඳලා තිබුණාද?", "ඉඳලා තිබුණේ නැහැ.", "ඉඳලා තිබුණේ නැද්ද?"],
    become: ["වෙලා තිබුණා.", "වෙලා තිබුණාද?", "වෙලා තිබුණේ නැහැ.", "වෙලා තිබුණේ නැද්ද?"],
  },
  {
    id: "fu", name: "Future", si: "අනාගත", formula: "S + will be + …",
    en: (_, S, s, x) => [`${S} will be ${x}.`, `Will ${s} be ${x}?`, `${S} will not be ${x}.`, `Won't ${s} be ${x}?`],
    stay: ["ඉඳීවි.", "ඉඳීවිද?", "ඉන්නේ නැහැ.", "ඉන්නේ නැද්ද?"],
    become: ["වේවි.", "වේවිද?", "වෙන්නේ නැහැ.", "වෙන්නේ නැද්ද?"],
  },
  {
    id: "fup", name: "Future Perfect", si: "පූර්ණ අනාගත", formula: "S + will have been + …",
    en: (_, S, s, x) => [`${S} will have been ${x}.`, `Will ${s} have been ${x}?`, `${S} will not have been ${x}.`, `Won't ${s} have been ${x}?`],
    stay: ["ඉඳලා තියෙයි.", "ඉඳලා තියෙයිද?", "ඉඳලා තියෙන්නේ නැහැ.", "ඉඳලා තියෙන්නේ නැද්ද?"],
    become: ["වෙලා තියෙයි.", "වෙලා තියෙයිද?", "වෙලා තියෙන්නේ නැහැ.", "වෙලා තියෙන්නේ නැද්ද?"],
  },
  {
    id: "gt", name: "Going to be", si: "සැලසුම (going to)", formula: "S + am / is / are going to be + …",
    en: (p, S, s, x) => [`${S} ${p.be} going to be ${x}.`, `${cap(p.be)} ${s} going to be ${x}?`, `${S} ${p.be} not going to be ${x}.`, S === "I" ? `Am I not going to be ${x}?` : `${p.be === "is" ? "Isn't" : "Aren't"} ${s} going to be ${x}?`],
    stay: ["ඉන්න යනවා.", "ඉන්න යනවාද?", "ඉන්න යන්නේ නැහැ.", "ඉන්න යන්නේ නැද්ද?"],
    become: ["වෙන්න යනවා.", "වෙන්න යනවාද?", "වෙන්න යන්නේ නැහැ.", "වෙන්න යන්නේ නැද්ද?"],
  },
  {
    id: "ca", name: "Can be", si: "හැකියාව (can)", formula: "S + can be + …",
    en: (_, S, s, x) => [`${S} can be ${x}.`, `Can ${s} be ${x}?`, `${S} cannot be ${x}.`, `Can't ${s} be ${x}?`],
    stay: ["ඉන්න පුළුවන්.", "ඉන්න පුළුවන්ද?", "ඉන්න බැහැ.", "ඉන්න බැරිද?"],
    become: ["වෙන්න පුළුවන්.", "වෙන්න පුළුවන්ද?", "වෙන්න බැහැ.", "වෙන්න බැරිද?"],
  },
  {
    id: "sh", name: "Should be", si: "උපදෙස් (should)", formula: "S + should be + …",
    en: (_, S, s, x) => [`${S} should be ${x}.`, `Should ${s} be ${x}?`, `${S} should not be ${x}.`, `Shouldn't ${s} be ${x}?`],
    stay: ["ඉන්න ඕනේ.", "ඉන්න ඕනෙද?", "ඉන්න ඕනේ නැහැ.", "ඉන්න ඕනේ නැද්ද?"],
    become: ["වෙන්න ඕනේ.", "වෙන්න ඕනෙද?", "වෙන්න ඕනේ නැහැ.", "වෙන්න ඕනේ නැද්ද?"],
  },
];
export type BeTenseId = (typeof BE_TENSES)[number]["id"];

/** 7 pronouns × Positive / Positive Question / Negative / Negative Question for one tense of "be" */
export function buildBe(item: BeItem, tense: BeTenseId = "ps"): BeRow[] {
  const no = item.ident ? "නෙවෙයි" : "නැහැ";
  const noQ = item.ident ? "නෙවෙයිද" : "නැද්ද";
  const T = BE_TENSES.find((t) => t.id === tense)!;
  return PRONOUNS.map((p) => {
    const S = p.en;
    const plural = S === "We" || S === "They";
    const en = pick(item.en, plural);
    const si = pick(item.si, plural);
    const stem = si.endsWith("යි") ? si.slice(0, -2) : si;
    const s = S === "I" ? "I" : S.toLowerCase();
    const subj = item.dat ? p.dat : p.si;
    const E = T.en(p, S, s, en);
    // identity ("a teacher") in the past: ගුරුවරයෙක් වෙලා හිටියා; feelings with මට…: බඩගිනි වුණා
    const ends = T.stay ? (item.dat ? T.become! : item.ident ? (tense === "pa" ? T.stay.map((x) => "වෙලා " + x) : T.become!) : T.stay) : null;
    const SI = ends ? ends.map((e) => `${subj} ${stem} ${e}`) : [`${subj} ${si}.`, `${subj} ${stem}ද?`, `${subj} ${stem} ${no}.`, `${subj} ${stem} ${noQ}?`];
    return { pronoun: S, pronounSi: p.si, cells: E.map((en, k) => ({ en, si: SI[k] })) };
  });
}
