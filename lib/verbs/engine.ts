import { IRREGULAR } from "./irregular";

export type Verb = {
  en: string; // base form, may be phrasal ("give up"); objects go in ov.o
  si: string; // Sinhala present (-නවා form)
  siPast: string; // Sinhala past (-ා form)
  ov: Record<string, string>; // optional Sinhala overrides
};

export function parseVerbs(raw: string): Verb[] {
  const seen = new Set<string>();
  const out: Verb[] = [];
  for (const line of raw.split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const [en, si, siPast, extra] = t.split("|").map((s) => s?.trim());
    if (!en || !si || !siPast || si === "..." || seen.has(en)) continue;
    seen.add(en);
    const ov: Record<string, string> = {};
    extra?.split(";").forEach((kv) => {
      const [k, v] = kv.split("=");
      if (k && v) ov[k.trim()] = v.trim();
    });
    out.push({ en, si, siPast, ov });
  }
  return out;
}

/* ---------------- English morphology ---------------- */
const VOWELS = "aeiou";
const DOUBLE_EXTRA = new Set([
  "begin", "forget", "prefer", "refer", "admit", "commit", "control", "occur", "permit", "regret",
  "submit", "upset", "omit", "equip", "transfer", "compel", "expel", "propel", "patrol", "rebel",
  "recur", "deter", "incur", "confer", "infer", "acquit", "outrun", "kidnap", "worship",
]);

function syllables(w: string) {
  return (w.match(/[aeiouy]+/g) || []).length;
}
function shouldDouble(w: string) {
  if (DOUBLE_EXTRA.has(w)) return true;
  if (syllables(w) !== 1 || w.length < 3) return false;
  const [a, b, c] = w.slice(-3);
  return !VOWELS.includes(a) && VOWELS.includes(b) && !VOWELS.includes(c) && !"wxy".includes(c) && !(a === "q");
}

function split(en: string) {
  const i = en.indexOf(" ");
  return i < 0 ? [en, ""] : [en.slice(0, i), en.slice(i)];
}

export function third(en: string) {
  const [h, r] = split(en);
  let x: string;
  if (h === "have") x = "has";
  else if (h === "be") x = "is";
  else if (/(s|sh|ch|x|z|o)$/.test(h)) x = h + "es";
  else if (/[^aeiou]y$/.test(h)) x = h.slice(0, -1) + "ies";
  else x = h + "s";
  return x + r;
}

export function ing(en: string) {
  const [h, r] = split(en);
  let x: string;
  if (h.endsWith("ie")) x = h.slice(0, -2) + "ying";
  else if (h === "be" || h === "see" || h === "flee" || h === "agree" || h === "free" || h === "guarantee") x = h + "ing";
  else if (/[^e]e$/.test(h) && !/(ye|oe)$/.test(h)) x = h.slice(0, -1) + "ing";
  else if (h.endsWith("ic")) x = h + "king";
  else if (shouldDouble(h)) x = h + h.slice(-1) + "ing";
  else x = h + "ing";
  return x + r;
}

export function past(en: string) {
  const [h, r] = split(en);
  const irr = IRREGULAR[h];
  let x: string;
  if (irr) x = irr[0];
  else if (h.endsWith("e")) x = h + "d";
  else if (/[^aeiou]y$/.test(h)) x = h.slice(0, -1) + "ied";
  else if (h.endsWith("ic")) x = h + "ked";
  else if (shouldDouble(h)) x = h + h.slice(-1) + "ed";
  else x = h + "ed";
  return x + r;
}

export function pastParticiple(en: string) {
  const [h, r] = split(en);
  const irr = IRREGULAR[h];
  return irr ? irr[1] + r : past(en);
}

/* ---------------- Sinhala morphology (colloquial) ---------------- */
function siPerfect(s: string, stem: string) {
  const words = s.split(" ");
  const last = words[words.length - 1];
  const pre = words.slice(0, -1).join(" ");
  const join = (w: string) => (pre ? pre + " " + w : w);
  if (last === "යනවා") return join("ගිහින්");
  if (last === "එනවා") return join("ඇවිත්");
  if (last === "ගෙනෙනවා") return join("ගෙනැවිත්");
  if (last === "දෙනවා") return join("දීලා");
  if (last === "ඉන්නවා") return join("ඉඳලා");
  if (last === "දන්නවා") return join("දැනගෙන");
  if (last.endsWith("බොනවා")) return join(last.slice(0, -5) + "බීලා");
  if (last.endsWith("කනවා")) return join(last.slice(0, -4) + "කාලා");
  if (stem.endsWith("ගන්")) return stem.slice(0, -3) + "ගෙන";
  if (stem.endsWith("ි")) return stem.slice(0, -1) + "ලා";
  return stem + "ලා";
}

export function siForms(v: Verb) {
  const s = v.si;
  const stem = s.endsWith("නවා") ? s.slice(0, -3) : s;
  const nasal = stem.endsWith("න්");
  const base = nasal ? stem.slice(0, -1) : stem; // "ගන්" -> "ගන"
  const pastNeg = v.siPast.endsWith("ා") ? v.siPast.slice(0, -1) + "ේ" : v.siPast;
  return {
    pres: s,
    neg: v.ov.neg ?? (nasal ? stem + "නේ" : stem + "න්නේ"),
    inf: v.ov.inf ?? (nasal ? stem + "න" : stem + "න්න"),
    cont: v.ov.cont ?? (nasal ? base + "ිමින්" : stem + "මින්"),
    fut: v.ov.fut ?? (nasal ? base + "ියි" : stem + "යි"),
    fut1: v.ov.fut1 ?? (nasal ? stem + "නම්" : stem + "න්නම්"),
    past: v.siPast,
    pastNeg: v.ov.pastNeg ?? pastNeg,
    pp: v.ov.pp ?? siPerfect(s, stem),
  };
}

/* ---------------- Sentence building ---------------- */
export const PRONOUNS = [
  { en: "I", si: "මම", dat: "මට", be: "am", was: "was", have: "have", do: "do", poss: "my", refl: "myself" },
  { en: "We", si: "අපි", dat: "අපිට", be: "are", was: "were", have: "have", do: "do", poss: "our", refl: "ourselves" },
  { en: "You", si: "ඔබ", dat: "ඔබට", be: "are", was: "were", have: "have", do: "do", poss: "your", refl: "yourself" },
  { en: "He", si: "ඔහු", dat: "ඔහුට", be: "is", was: "was", have: "has", do: "does", poss: "his", refl: "himself" },
  { en: "She", si: "ඇය", dat: "ඇයට", be: "is", was: "was", have: "has", do: "does", poss: "her", refl: "herself" },
  { en: "It", si: "එය", dat: "එයට", be: "is", was: "was", have: "has", do: "does", poss: "its", refl: "itself" },
  { en: "They", si: "ඔවුන්", dat: "ඔවුන්ට", be: "are", was: "were", have: "have", do: "do", poss: "their", refl: "themselves" },
] as const;

export const FORMS = ["Positive", "Positive Question", "Negative", "Negative Question"] as const;
export type FormName = (typeof FORMS)[number];

export const TENSES = [
  { id: "ps", group: "Present", name: "Present Simple", si: "සරල වර්තමාන කාලය", time: "every day", siTime: "දිනපතා", formula: "S + V1(s/es)  |  do/does + S + V1?  |  S + don't/doesn't + V1" },
  { id: "pc", group: "Present", name: "Present Continuous", si: "අඛණ්ඩ වර්තමාන කාලය", time: "now", siTime: "දැන්", formula: "S + am/is/are + V-ing" },
  { id: "pp", group: "Present", name: "Present Perfect", si: "පූර්ණ වර්තමාන කාලය", time: "today", siTime: "අද", formula: "S + have/has + V3" },
  { id: "ppc", group: "Present", name: "Present Perfect Continuous", si: "පූර්ණ අඛණ්ඩ වර්තමාන කාලය", time: "since morning", siTime: "උදේ ඉඳන්", formula: "S + have/has + been + V-ing" },
  { id: "pa", group: "Past", name: "Past Simple", si: "සරල අතීත කාලය", time: "yesterday", siTime: "ඊයේ", formula: "S + V2  |  did + S + V1?  |  S + didn't + V1" },
  { id: "pac", group: "Past", name: "Past Continuous", si: "අඛණ්ඩ අතීත කාලය", time: "at that time", siTime: "ඒ වෙලාවේ", formula: "S + was/were + V-ing" },
  { id: "pap", group: "Past", name: "Past Perfect", si: "පූර්ණ අතීත කාලය", time: "by then", siTime: "ඒ වෙනකොට", formula: "S + had + V3" },
  { id: "papc", group: "Past", name: "Past Perfect Continuous", si: "පූර්ණ අඛණ්ඩ අතීත කාලය", time: "for an hour", siTime: "පැයක් තිස්සේ", formula: "S + had + been + V-ing" },
  { id: "fu", group: "Future", name: "Future Simple", si: "සරල අනාගත කාලය", time: "tomorrow", siTime: "හෙට", formula: "S + will + V1" },
  { id: "fuc", group: "Future", name: "Future Continuous", si: "අඛණ්ඩ අනාගත කාලය", time: "this time tomorrow", siTime: "හෙට මේ වෙලාවට", formula: "S + will + be + V-ing" },
  { id: "fup", group: "Future", name: "Future Perfect", si: "පූර්ණ අනාගත කාලය", time: "by tomorrow", siTime: "හෙට වෙනකොට", formula: "S + will + have + V3" },
  { id: "fupc", group: "Future", name: "Future Perfect Continuous", si: "පූර්ණ අඛණ්ඩ අනාගත කාලය", time: "for two hours", siTime: "පැය දෙකක් තිස්සේ", formula: "S + will + have + been + V-ing" },
  { id: "gt", group: "Modals", name: "Going to (Plan)", si: "සැලසුම (going to)", time: "tomorrow", siTime: "හෙට", formula: "S + am/is/are + going to + V1" },
  { id: "ca", group: "Modals", name: "Can (Ability)", si: "හැකියාව (can)", time: "", siTime: "", formula: "S + can + V1" },
  { id: "co", group: "Modals", name: "Could (Past ability)", si: "අතීත හැකියාව (could)", time: "last year", siTime: "පසුගිය අවුරුද්දේ", formula: "S + could + V1" },
  { id: "sh", group: "Modals", name: "Should (Advice)", si: "උපදෙස් (should)", time: "", siTime: "", formula: "S + should + V1" },
  { id: "ht", group: "Modals", name: "Have to (Necessity)", si: "අවශ්‍යතාවය (have to)", time: "today", siTime: "අද", formula: "S + have/has to + V1" },
  { id: "wl", group: "Modals", name: "Would like to (Wish)", si: "කැමැත්ත (would like to)", time: "", siTime: "", formula: "S + would like to + V1" },
] as const;
export type TenseId = (typeof TENSES)[number]["id"];

/**
 * Time words rotated across the pronoun rows (and shifted per verb) so the sentences are not all the same.
 * `mid` words (always, usually…) go before the main verb: "He always eats", "Does he always eat?".
 */
type TimeWord = { en: string; si: string; mid?: boolean };
const TIME_SETS: Partial<Record<string, TimeWord[]>> = {
  ps: [
    { en: "every day", si: "දිනපතා" },
    { en: "always", si: "හැමදාම", mid: true },
    { en: "usually", si: "සාමාන්‍යයෙන්", mid: true },
    { en: "often", si: "නිතර", mid: true },
    { en: "sometimes", si: "සමහර වෙලාවට", mid: true },
    { en: "every morning", si: "හැම උදේම" },
    { en: "on weekends", si: "සති අන්තවල" },
  ],
  pc: [
    { en: "now", si: "දැන්" },
    { en: "right now", si: "මේ වෙලාවේ" },
    { en: "at the moment", si: "මේ මොහොතේ" },
    { en: "today", si: "අද" },
    { en: "this week", si: "මේ සතියේ" },
  ],
  pp: [
    { en: "today", si: "අද" },
    { en: "this week", si: "මේ සතියේ" },
    { en: "this year", si: "මේ අවුරුද්දේ" },
    { en: "recently", si: "මෑතකදී" },
  ],
  ppc: [
    { en: "since morning", si: "උදේ ඉඳන්" },
    { en: "for two hours", si: "පැය දෙකක් තිස්සේ" },
    { en: "all day", si: "මුළු දවසම" },
    { en: "since Monday", si: "සඳුදා ඉඳන්" },
  ],
  pa: [
    { en: "yesterday", si: "ඊයේ" },
    { en: "last night", si: "ඊයේ රෑ" },
    { en: "last week", si: "පසුගිය සතියේ" },
    { en: "this morning", si: "අද උදේ" },
    { en: "two days ago", si: "දවස් දෙකකට කලින්" },
  ],
  pac: [
    { en: "at that time", si: "ඒ වෙලාවේ" },
    { en: "at eight last night", si: "ඊයේ රෑ අටට" },
    { en: "all evening", si: "මුළු හවස පුරාම" },
    { en: "at noon yesterday", si: "ඊයේ දවල්" },
  ],
  pap: [
    { en: "by then", si: "ඒ වෙනකොට" },
    { en: "before noon", si: "දවල්ට කලින්" },
    { en: "by last Friday", si: "පසුගිය සිකුරාදා වෙනකොට" },
  ],
  fu: [
    { en: "tomorrow", si: "හෙට" },
    { en: "next week", si: "ලබන සතියේ" },
    { en: "tonight", si: "අද රෑ" },
    { en: "next month", si: "ලබන මාසේ" },
    { en: "soon", si: "ඉක්මනින්" },
  ],
  fuc: [
    { en: "this time tomorrow", si: "හෙට මේ වෙලාවට" },
    { en: "at nine tonight", si: "අද රෑ නවයට" },
    { en: "all day tomorrow", si: "හෙට මුළු දවසම" },
  ],
  fup: [
    { en: "by tomorrow", si: "හෙට වෙනකොට" },
    { en: "by next week", si: "ලබන සතිය වෙනකොට" },
    { en: "by evening", si: "හවස් වෙනකොට" },
  ],
  gt: [
    { en: "tomorrow", si: "හෙට" },
    { en: "next week", si: "ලබන සතියේ" },
    { en: "this evening", si: "අද හවස" },
    { en: "next year", si: "ලබන අවුරුද්දේ" },
  ],
  co: [
    { en: "last year", si: "පසුගිය අවුරුද්දේ" },
    { en: "as a child", si: "පොඩි කාලේ" },
    { en: "yesterday", si: "ඊයේ" },
  ],
  ht: [
    { en: "today", si: "අද" },
    { en: "tomorrow", si: "හෙට" },
    { en: "every day", si: "දිනපතා" },
    { en: "this week", si: "මේ සතියේ" },
  ],
};
const seed = (s: string) => [...s].reduce((a, c) => a + c.charCodeAt(0), 0);

export type Sentence = { pronoun: string; form: FormName; en: string; si: string };

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
type Q = [string, string, string, string];

export function buildSentences(verb: Verb, tense: TenseId): Sentence[] {
  const T = TENSES.find((x) => x.id === tense)!;
  const f = siForms(verb);
  // optional object: o=English object/Sinhala object
  const [oEn, oSi] = (verb.ov.o ?? "").split("/");
  const v = { ...verb, en: oEn ? `${verb.en} ${oEn}` : verb.en };
  if (oSi) for (const k of Object.keys(f) as (keyof typeof f)[]) f[k] = `${oSi} ${f[k]}`;

  const V = v.en, Ving = ing(v.en), V2 = past(v.en), V3 = pastParticiple(v.en);
  const out: Sentence[] = [];
  const set = TIME_SETS[tense];
  const base = seed(verb.en);
  PRONOUNS.forEach((p, pi) => {
    const S = p.en;
    const s = S === "I" ? "I" : S.toLowerCase();
    const is3 = p.do === "does";
    const tw: TimeWord = set ? set[(base + pi) % set.length] : { en: T.time, si: T.siTime };
    const adv = tw.mid ? tw.en + " " : ""; // mid-position adverb (before the verb)
    const tm = tw.en && !tw.mid ? " " + tw.en : "";
    const st = tw.si ? tw.si + " " : "";
    const N = p.si + " " + st; // nominative subject + time
    const D = p.dat + " " + st; // dative subject + time
    const dn = is3 ? "doesn't" : "don't";
    const hv = p.have, hvn = p.have === "has" ? "hasn't" : "haven't";
    const wn = p.was === "was" ? "wasn't" : "weren't";
    // Negative question with be: "Am I not …?" for I, "Isn't he …?" / "Aren't we …?" for others
    const beNegQ = (rest: string) => (S === "I" ? `Am I not ${rest}?` : `${p.be === "is" ? "Isn't" : "Aren't"} ${s} ${rest}?`);
    let en: Q, si: Q;
    switch (tense) {
      case "ps":
        en = [
          `${S} ${adv}${is3 ? third(V) : V}${tm}.`,
          `${cap(p.do)} ${s} ${adv}${V}${tm}?`,
          // "He doesn't sometimes eat" is unnatural, so "sometimes" moves to the front
          tw.en === "sometimes" ? `Sometimes ${s} ${dn} ${V}.` : `${S} ${dn} ${adv}${V}${tm}.`,
          `${cap(dn)} ${s} ${adv}${V}${tm}?`,
        ];
        si = [`${N}${f.pres}.`, `${N}${f.pres}ද?`, `${N}${f.neg} නැහැ.`, `${N}${f.neg} නැද්ද?`];
        break;
      case "pc":
      case "ppc":
        en = tense === "pc"
          ? [`${S} ${p.be} ${Ving}${tm}.`, `${cap(p.be)} ${s} ${Ving}${tm}?`, `${S} ${p.be} not ${Ving}${tm}.`, beNegQ(`${Ving}${tm}`)]
          : [`${S} ${hv} been ${Ving}${tm}.`, `${cap(hv)} ${s} been ${Ving}${tm}?`, `${S} ${hvn} been ${Ving}${tm}.`, `${cap(hvn)} ${s} been ${Ving}${tm}?`];
        si = [`${N}${f.cont} ඉන්නවා.`, `${N}${f.cont} ඉන්නවාද?`, `${N}${f.cont} ඉන්නේ නැහැ.`, `${N}${f.cont} ඉන්නේ නැද්ද?`];
        break;
      case "pp":
        en = [`${S} ${hv} ${V3}${tm}.`, `${cap(hv)} ${s} ${V3}${tm}?`, `${S} ${hvn} ${V3}${tm}.`, `${cap(hvn)} ${s} ${V3}${tm}?`];
        si = [`${N}${f.pp} තියෙනවා.`, `${N}${f.pp} තියෙනවාද?`, `${N}${f.pp} නැහැ.`, `${N}${f.pp} නැද්ද?`];
        break;
      case "pa":
        en = [`${S} ${V2}${tm}.`, `Did ${s} ${V}${tm}?`, `${S} didn't ${V}${tm}.`, `Didn't ${s} ${V}${tm}?`];
        si = [`${N}${f.past}.`, `${N}${f.past}ද?`, `${N}${f.pastNeg} නැහැ.`, `${N}${f.pastNeg} නැද්ද?`];
        break;
      case "pac":
      case "papc":
        en = tense === "pac"
          ? [`${S} ${p.was} ${Ving}${tm}.`, `${cap(p.was)} ${s} ${Ving}${tm}?`, `${S} ${p.was} not ${Ving}${tm}.`, `${cap(wn)} ${s} ${Ving}${tm}?`]
          : [`${S} had been ${Ving}${tm}.`, `Had ${s} been ${Ving}${tm}?`, `${S} hadn't been ${Ving}${tm}.`, `Hadn't ${s} been ${Ving}${tm}?`];
        si = [`${N}${f.cont} හිටියා.`, `${N}${f.cont} හිටියාද?`, `${N}${f.cont} හිටියේ නැහැ.`, `${N}${f.cont} හිටියේ නැද්ද?`];
        break;
      case "pap":
        en = [`${S} had ${V3}${tm}.`, `Had ${s} ${V3}${tm}?`, `${S} hadn't ${V3}${tm}.`, `Hadn't ${s} ${V3}${tm}?`];
        si = [`${N}${f.pp} තිබුණා.`, `${N}${f.pp} තිබුණාද?`, `${N}${f.pp} තිබුණේ නැහැ.`, `${N}${f.pp} තිබුණේ නැද්ද?`];
        break;
      case "fu":
        en = [`${S} will ${V}${tm}.`, `Will ${s} ${V}${tm}?`, `${S} won't ${V}${tm}.`, `Won't ${s} ${V}${tm}?`];
        si = [`${N}${S === "I" ? f.fut1 : f.fut}.`, `${N}${S === "I" ? f.inf : f.fut}ද?`, `${N}${f.neg} නැහැ.`, `${N}${f.neg} නැද්ද?`];
        break;
      case "fuc":
      case "fupc":
        en = tense === "fuc"
          ? [`${S} will be ${Ving}${tm}.`, `Will ${s} be ${Ving}${tm}?`, `${S} won't be ${Ving}${tm}.`, `Won't ${s} be ${Ving}${tm}?`]
          : [`${S} will have been ${Ving}${tm}.`, `Will ${s} have been ${Ving}${tm}?`, `${S} won't have been ${Ving}${tm}.`, `Won't ${s} have been ${Ving}${tm}?`];
        si = [`${N}${f.cont} ${S === "I" ? "ඉන්නම්" : "ඉඳියි"}.`, `${N}${f.cont} ඉඳියිද?`, `${N}${f.cont} ඉන්නේ නැහැ.`, `${N}${f.cont} ඉන්නේ නැද්ද?`];
        break;
      case "fup":
        en = [`${S} will have ${V3}${tm}.`, `Will ${s} have ${V3}${tm}?`, `${S} won't have ${V3}${tm}.`, `Won't ${s} have ${V3}${tm}?`];
        si = [`${N}${f.pp} ඇති.`, `${N}${f.pp} ඇතිද?`, `${N}${f.pp} නැති වෙයි.`, `${N}${f.pp} නැති වෙයිද?`];
        break;
      case "gt":
        en = [`${S} ${p.be} going to ${V}${tm}.`, `${cap(p.be)} ${s} going to ${V}${tm}?`, `${S} ${p.be} not going to ${V}${tm}.`, beNegQ(`going to ${V}${tm}`)];
        si = [`${N}${f.inf} යනවා.`, `${N}${f.inf} යනවාද?`, `${N}${f.inf} යන්නේ නැහැ.`, `${N}${f.inf} යන්නේ නැද්ද?`];
        break;
      case "ca":
        en = [`${S} can ${V}.`, `Can ${s} ${V}?`, `${S} can't ${V}.`, `Can't ${s} ${V}?`];
        si = [`${D}${f.inf} පුළුවන්.`, `${D}${f.inf} පුළුවන්ද?`, `${D}${f.inf} බැහැ.`, `${D}${f.inf} බැරිද?`];
        break;
      case "co":
        en = [`${S} could ${V}${tm}.`, `Could ${s} ${V}${tm}?`, `${S} couldn't ${V}${tm}.`, `Couldn't ${s} ${V}${tm}?`];
        si = [`${D}${f.inf} පුළුවන් වුණා.`, `${D}${f.inf} පුළුවන් වුණාද?`, `${D}${f.inf} බැරි වුණා.`, `${D}${f.inf} බැරි වුණාද?`];
        break;
      case "sh":
        en = [`${S} should ${V}.`, `Should ${s} ${V}?`, `${S} shouldn't ${V}.`, `Shouldn't ${s} ${V}?`];
        si = [`${N}${f.inf} ඕනෑ.`, `${N}${f.inf} ඕනෑද?`, `${N}${f.inf} ඕනෑ නැහැ.`, `${N}${f.inf} ඕනෑ නැද්ද?`];
        break;
      case "ht":
        en = [`${S} ${is3 ? "has" : "have"} to ${V}${tm}.`, `${cap(p.do)} ${s} have to ${V}${tm}?`, `${S} ${dn} have to ${V}${tm}.`, `${cap(dn)} ${s} have to ${V}${tm}?`];
        si = [`${D}${f.inf} සිදු වෙනවා.`, `${D}${f.inf} සිදු වෙනවාද?`, `${D}${f.inf} සිදු වෙන්නේ නැහැ.`, `${D}${f.inf} සිදු වෙන්නේ නැද්ද?`];
        break;
      default:
        en = [`${S} would like to ${V}.`, `Would ${s} like to ${V}?`, `${S} wouldn't like to ${V}.`, `Wouldn't ${s} like to ${V}?`];
        si = [`${N}${f.inf} කැමතියි.`, `${N}${f.inf} කැමතිද?`, `${N}${f.inf} කැමති නැහැ.`, `${N}${f.inf} කැමති නැද්ද?`];
    }
    const own = (x: string) => x.replace(/\byourself\b/g, p.refl).replace(/\byour\b/g, p.poss);
    FORMS.forEach((form, i) => out.push({ pronoun: S, form, en: own(en[i]), si: si[i] }));
  });
  return out;
}
