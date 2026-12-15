import { PRONOUNS, ing, pastParticiple, siForms, type Verb } from "./verbs/engine";
import type { FormRow } from "@/components/FormTable";

export const COUNT = 250;

type P = { be: string; was: string; have: string; do: string };
type F = ReturnType<typeof siForms>;

/** one tense / modal of the negative: "I am not eating rice" … "neither am I" */
type Col = {
  en: string;
  si: string;
  neg: (s: P, V: string) => string; // negative verb part for a subject
  aux: (s: P) => string; // the helper in "neither ___ I"
  siv: (f: F) => string; // Sinhala verb part (after the object)
  dat?: boolean; // Sinhala subject in the dative: මටත් … බැහැ
};

const notBe = (be: string) => (be === "am" ? "am not" : be === "is" ? "isn't" : "aren't");

/** 12 patterns that cover every common negative — shown as 3 tables of 4 */
const COLS: Col[] = [
  { en: "Present Simple", si: "සරල වර්තමාන", neg: (s, V) => `${s.do === "does" ? "doesn't" : "don't"} ${V}`, aux: (s) => s.do, siv: (f) => `${f.neg} නැහැ` },
  { en: "Present Continuous", si: "අඛණ්ඩ වර්තමාන", neg: (s, V) => `${notBe(s.be)} ${ing(V)}`, aux: (s) => s.be, siv: (f) => `${f.cont} ඉන්නේ නැහැ` },
  { en: "Present Perfect", si: "පූර්ණ වර්තමාන", neg: (s, V) => `${s.have === "has" ? "hasn't" : "haven't"} ${pastParticiple(V)}`, aux: (s) => s.have, siv: (f) => `${f.pp} නැහැ` },
  { en: "Past Simple", si: "සරල අතීත", neg: (_, V) => `didn't ${V}`, aux: () => "did", siv: (f) => `${f.pastNeg} නැහැ` },
  { en: "Past Continuous", si: "අඛණ්ඩ අතීත", neg: (s, V) => `${s.was === "was" ? "wasn't" : "weren't"} ${ing(V)}`, aux: (s) => s.was, siv: (f) => `${f.cont} හිටියේ නැහැ` },
  { en: "Past Perfect", si: "පූර්ණ අතීත", neg: (_, V) => `hadn't ${pastParticiple(V)}`, aux: () => "had", siv: (f) => `${f.pp} තිබුණේ නැහැ` },
  { en: "Future (will)", si: "අනාගත (will)", neg: (_, V) => `won't ${V}`, aux: () => "will", siv: (f) => `${f.neg} නැහැ` },
  { en: "Going to", si: "සැලසුම (going to)", neg: (s, V) => `${notBe(s.be)} going to ${V}`, aux: (s) => s.be, siv: (f) => `${f.inf} යන්නේ නැහැ` },
  { en: "Can", si: "හැකියාව (can)", neg: (_, V) => `can't ${V}`, aux: () => "can", siv: (f) => `${f.inf} බැහැ`, dat: true },
  { en: "Could", si: "අතීත හැකියාව (could)", neg: (_, V) => `couldn't ${V}`, aux: () => "could", siv: (f) => `${f.inf} බැරි වුණා`, dat: true },
  { en: "Should", si: "යුතුකම (should)", neg: (_, V) => `shouldn't ${V}`, aux: () => "should", siv: (f) => `${f.inf} හොඳ නැහැ` },
  { en: "Have to", si: "අවශ්‍යතාව (have to)", neg: (s, V) => `${s.do === "does" ? "doesn't" : "don't"} have to ${V}`, aux: (s) => s.do, siv: (f) => `${f.inf} ඕන නැහැ`, dat: true },
];

/** the 3 table headings: [English, Sinhala] per table */
export const HEADS = [0, 4, 8].map((s) => ({ en: COLS.slice(s, s + 4).map((c) => c.en), si: COLS.slice(s, s + 4).map((c) => c.si) }));
export const PATTERNS = COLS.length;

// "too / also" forms of the pronouns in Sinhala: මමත්, මටත් …
const ALSO = ["මමත්", "අපිත්", "ඔබත්", "ඔහුත්", "ඇයත්", "එයත්", "ඔවුනුත්"];
const ALSO_DAT = ["මටත්", "අපිටත්", "ඔබටත්", "ඔහුටත්", "ඇයටත්", "එයටත්", "ඔවුන්ටත්"];

// The other person in "My friend doesn't …, and neither do I."
const PEOPLE = [
  { en: "My friend", si: "මගේ යාළුවා", dat: "මගේ යාළුවාට", is3: true },
  { en: "My brother", si: "මගේ සහෝදරයා", dat: "මගේ සහෝදරයාට", is3: true },
  { en: "My sister", si: "මගේ සහෝදරිය", dat: "මගේ සහෝදරියට", is3: true },
  { en: "Our teacher", si: "අපේ ගුරුතුමා", dat: "අපේ ගුරුතුමාට", is3: true },
  { en: "Kamal", si: "කමල්", dat: "කමල්ට", is3: true },
  { en: "Nimali", si: "නිමාලි", dat: "නිමාලිට", is3: true },
  { en: "My parents", si: "මගේ දෙමාපියන්", dat: "මගේ දෙමාපියන්ට", is3: false },
];
const third: P = { be: "is", was: "was", have: "has", do: "does" };
const plural: P = { be: "are", was: "were", have: "have", do: "do" };

/** 250 verbs for each section, different ones for either and neither. Verbs with an object read better, so they come first. */
export function pickVerbs(all: Verb[], kind: "either" | "neither"): Verb[] {
  const pool = [...all.filter((v) => v.ov.o), ...all.filter((v) => !v.ov.o)];
  return kind === "either" ? pool.slice(0, COUNT) : pool.slice(COUNT, COUNT * 2);
}

export function verbParts(verb: Verb) {
  const [oEn, oSi] = (verb.ov.o ?? "").split("/");
  const f = siForms(verb);
  const obj = oSi ? oSi + " " : "";
  return { phrase: oEn ? `${verb.en} ${oEn}` : verb.en, f, obj };
}

export const own = (x: string, p: (typeof PRONOUNS)[number]) => x.replace(/\byourself\b/g, p.refl).replace(/\byour\b/g, p.poss);

const groups = (row: (c: Col) => { en: string; si: string }, p: (typeof PRONOUNS)[number]) =>
  [0, 4, 8].map((s) => ({ pronoun: p.en, pronounSi: p.si, cells: COLS.slice(s, s + 4).map(row) }));

/** "I don't eat rice either." — 12 negative patterns + either, as 3 tables */
export function buildEither(verb: Verb): FormRow[][] {
  const { phrase, f, obj } = verbParts(verb);
  const rows = PRONOUNS.map((p, i) => groups((c) => ({ en: `${p.en} ${c.neg(p, own(phrase, p))} either.`, si: `${c.dat ? ALSO_DAT[i] : ALSO[i]} ${obj}${c.siv(f)}.` }), p));
  return [0, 1, 2].map((g) => rows.map((r) => r[g]));
}

/** "My friend doesn't eat rice, and neither do I." — agreeing with 12 kinds of negative, as 3 tables */
export function buildNeither(verb: Verb, n: number): FormRow[][] {
  const { phrase, f, obj } = verbParts(verb);
  const who = PEOPLE[n % PEOPLE.length];
  const w = who.is3 ? third : plural;
  // "your" in an object belongs to the first person: "My friend doesn't do their homework"
  const V = phrase.replace(/\byourself\b/g, "themselves").replace(/\byour\b/g, "their");
  const rows = PRONOUNS.map((p, i) => {
    const s = p.en === "I" ? "I" : p.en.toLowerCase();
    return groups(
      (c) => ({
        en: `${who.en} ${c.neg(w, V)}, and neither ${c.aux(p)} ${s}.`,
        si: c.dat ? `${who.dat} ${obj}${c.siv(f)}, ${ALSO_DAT[i]} ${c.siv(f).replace(f.inf + " ", "")}.` : `${who.si} ${obj}${c.siv(f)}, ${ALSO[i]} ${c.siv(f)}.`,
      }),
      p,
    );
  });
  return [0, 1, 2].map((g) => rows.map((r) => r[g]));
}
