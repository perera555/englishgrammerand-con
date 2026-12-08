import { PRONOUNS, siForms, type Verb } from "./verbs/engine";
import type { FormRow } from "@/components/FormTable";

/** Column headings for the either / neither tables */
export const EN_HEAD = ["Present", "Past", "Future", "Can"];
export const SI_HEAD = ["වර්තමාන", "අතීත", "අනාගත", "හැකියාව (can)"];

export const COUNT = 250;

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

/** 250 verbs for each section, different ones for either and neither. Verbs with an object read better, so they come first. */
export function pickVerbs(all: Verb[], kind: "either" | "neither"): Verb[] {
  const pool = [...all.filter((v) => v.ov.o), ...all.filter((v) => !v.ov.o)];
  return kind === "either" ? pool.slice(0, COUNT) : pool.slice(COUNT, COUNT * 2);
}

function parts(verb: Verb) {
  const [oEn, oSi] = (verb.ov.o ?? "").split("/");
  const f = siForms(verb);
  const obj = oSi ? oSi + " " : "";
  return { phrase: oEn ? `${verb.en} ${oEn}` : verb.en, f, obj };
}

const own = (x: string, p: (typeof PRONOUNS)[number]) => x.replace(/\byourself\b/g, p.refl).replace(/\byour\b/g, p.poss);

/** "I don't eat rice either." — negative sentence + either */
export function buildEither(verb: Verb): FormRow[] {
  const { phrase, f, obj } = parts(verb);
  return PRONOUNS.map((p, i) => {
    const S = p.en;
    const dn = p.do === "does" ? "doesn't" : "don't";
    const V = own(phrase, p);
    return {
      pronoun: S,
      pronounSi: p.si,
      cells: [
        { en: `${S} ${dn} ${V} either.`, si: `${ALSO[i]} ${obj}${f.neg} නැහැ.` },
        { en: `${S} didn't ${V} either.`, si: `${ALSO[i]} ${obj}${f.pastNeg} නැහැ.` },
        { en: `${S} won't ${V} either.`, si: `${ALSO[i]} ${obj}${f.neg} නැහැ.` },
        { en: `${S} can't ${V} either.`, si: `${ALSO_DAT[i]} ${obj}${f.inf} බැහැ.` },
      ],
    };
  });
}

/** "My friend doesn't eat rice, and neither do I." — agreeing with a negative */
export function buildNeither(verb: Verb, n: number): FormRow[] {
  const { phrase, f, obj } = parts(verb);
  const who = PEOPLE[n % PEOPLE.length];
  const whoDn = who.is3 ? "doesn't" : "don't";
  return PRONOUNS.map((p, i) => {
    const s = p.en === "I" ? "I" : p.en.toLowerCase();
    // "your" in an object belongs to the first person: "My friend doesn't do their homework"
    const V = phrase.replace(/\byourself\b/g, "themselves").replace(/\byour\b/g, "their");
    return {
      pronoun: p.en,
      pronounSi: p.si,
      cells: [
        { en: `${who.en} ${whoDn} ${V}, and neither ${p.do} ${s}.`, si: `${who.si} ${obj}${f.neg} නැහැ, ${ALSO[i]} ${f.neg} නැහැ.` },
        { en: `${who.en} didn't ${V}, and neither did ${s}.`, si: `${who.si} ${obj}${f.pastNeg} නැහැ, ${ALSO[i]} ${f.pastNeg} නැහැ.` },
        { en: `${who.en} won't ${V}, and neither will ${s}.`, si: `${who.si} ${obj}${f.neg} නැහැ, ${ALSO[i]} ${f.neg} නැහැ.` },
        { en: `${who.en} can't ${V}, and neither can ${s}.`, si: `${who.dat} ${obj}${f.inf} බැහැ, ${ALSO_DAT[i]} බැහැ.` },
      ],
    };
  });
}
