import { PRONOUNS, ing, past, pastParticiple, third, type Verb } from "./verbs/engine";
import type { FormRow } from "@/components/FormTable";
import { own, verbParts } from "./either";

/** 1000 verbs for the If and Would sections (verbs with an object first, a few that read badly left out) */
export const IF_COUNT = 1000;
const SKIP = new Set(["be", "die", "kill", "murder", "steal", "rob", "hang", "shoot", "stab", "drown"]);
export function pickIfVerbs(all: Verb[]): Verb[] {
  const ok = all.filter((v) => !SKIP.has(v.en.split(" ")[0]));
  return [...ok.filter((v) => v.ov.o), ...ok.filter((v) => !v.ov.o)].slice(0, IF_COUNT);
}

type Pr = (typeof PRONOUNS)[number];
const subj = (p: Pr) => (p.en === "I" ? "I" : p.en.toLowerCase());
const pres = (p: Pr, V: string) => (p.do === "does" ? third(V) : V);

/* ---------------- If: Zero · First · Second · Third conditional ---------------- */
export const IF_HEAD = ["Zero conditional", "First conditional", "Second conditional", "Third conditional"];
export const IF_HEAD_SI = ["ශුන්‍ය කොන්දේසි (සැමවිටම සත්‍ය)", "පළමු කොන්දේසි (සිදුවිය හැකි)", "දෙවන කොන්දේසි (මනඃකල්පිත)", "තෙවන කොන්දේසි (අතීතය — සිදු නොවූ)"];
export const IF_FORMULA = [
  "If + present, present",
  "If + present, will + V1",
  "If + past (V2), would + V1",
  "If + had + V3, would have + V3",
];

/** results: English base (be = "be happy"), Sinhala [zero, first, second, third] */
const RESULTS: { en: string; si: [string, string, string, string] }[] = [
  { en: "be happy", si: ["සතුටු වෙනවා", "සතුටු වෙයි", "සතුටු වේවි", "සතුටු වෙන්න තිබුණා"] },
  { en: "get stronger", si: ["ශක්තිමත් වෙනවා", "ශක්තිමත් වෙයි", "ශක්තිමත් වේවි", "ශක්තිමත් වෙන්න තිබුණා"] },
  { en: "save time", si: ["කාලය ඉතුරු කරනවා", "කාලය ඉතුරු කරයි", "කාලය ඉතුරු කරාවි", "කාලය ඉතුරු කරන්න තිබුණා"] },
  { en: "feel better", si: ["හොඳක් දැනෙනවා", "හොඳක් දැනෙයි", "හොඳක් දැනේවි", "හොඳක් දැනෙන්න තිබුණා"] },
  { en: "learn a lot", si: ["ගොඩක් ඉගෙන ගන්නවා", "ගොඩක් ඉගෙන ගනියි", "ගොඩක් ඉගෙන ගනීවි", "ගොඩක් ඉගෙන ගන්න තිබුණා"] },
  { en: "finish early", si: ["ඉක්මනින් ඉවර කරනවා", "ඉක්මනින් ඉවර කරයි", "ඉක්මනින් ඉවර කරාවි", "ඉක්මනින් ඉවර කරන්න තිබුණා"] },
  { en: "be late", si: ["පරක්කු වෙනවා", "පරක්කු වෙයි", "පරක්කු වේවි", "පරක්කු වෙන්න තිබුණා"] },
  { en: "get good results", si: ["හොඳ ප්‍රතිඵල ලබනවා", "හොඳ ප්‍රතිඵල ලබයි", "හොඳ ප්‍රතිඵල ලබාවි", "හොඳ ප්‍රතිඵල ලබන්න තිබුණා"] },
  { en: "feel tired", si: ["මහන්සි වෙනවා", "මහන්සි වෙයි", "මහන්සි වේවි", "මහන්සි වෙන්න තිබුණා"] },
  { en: "save money", si: ["සල්ලි ඉතුරු කරනවා", "සල්ලි ඉතුරු කරයි", "සල්ලි ඉතුරු කරාවි", "සල්ලි ඉතුරු කරන්න තිබුණා"] },
];

function result(r: string, p: Pr, k: 0 | 1 | 2 | 3) {
  const isBe = r.startsWith("be ");
  const rest = r.slice(3);
  if (k === 0) return isBe ? `${p.be} ${rest}` : pres(p, r);
  if (k === 1) return `will ${r}`;
  if (k === 2) return `would ${r}`;
  return isBe ? `would have been ${rest}` : `would have ${pastParticiple(r)}`;
}

/** "If I eat rice, I feel better." … "If I had eaten rice, I would have felt better." */
export function buildIf(verb: Verb, n: number): FormRow[] {
  const { phrase, f, obj } = verbParts(verb);
  const pastIf = verb.siPast.endsWith("ා") ? verb.siPast.slice(0, -1) + "ොත්" : `${f.pres} නම්`;
  return PRONOUNS.map((p, i) => {
    const V = own(phrase, p);
    const R = RESULTS[(n + i) % RESULTS.length];
    const s = subj(p);
    const S = p.en;
    const r = own(R.en, p);
    return {
      pronoun: S,
      pronounSi: p.si,
      cells: [
        { en: `If ${s} ${pres(p, V)}, ${s} ${result(r, p, 0)}.`, si: `${p.si} ${obj}${f.pres} නම්, ${R.si[0]}.` },
        { en: `If ${s} ${pres(p, V)}, ${s} ${result(r, p, 1)}.`, si: `${p.si} ${obj}${pastIf}, ${R.si[1]}.` },
        { en: `If ${s} ${past(V)}, ${s} ${result(r, p, 2)}.`, si: `${p.si} ${obj}${verb.siPast} නම්, ${R.si[2]}.` },
        { en: `If ${s} had ${pastParticiple(V)}, ${s} ${result(r, p, 3)}.`, si: `${p.si} ${obj}${f.pp} තිබුණා නම්, ${R.si[3]}.` },
      ],
    };
  });
}

/* ---------------- Would: 4 patterns × Positive / Question / Negative / Negative question ---------------- */
export const WOULD = [
  { id: "would", name: "Would + V1", si: "would + V1 (…යි / …න්නම්)", formula: "S + would + V1  |  Would + S + V1?  |  S + wouldn't + V1" },
  { id: "would-have", name: "Would have + V3", si: "would have + V3 (…න්න තිබුණා)", formula: "S + would have + V3  |  Would + S + have + V3?  |  S + wouldn't have + V3" },
  { id: "would-like", name: "Would like to + V1", si: "would like to (…න්න කැමතියි)", formula: "S + would like to + V1  |  Would + S + like to + V1?  |  S + wouldn't like to + V1" },
  { id: "would-rather", name: "Would rather + V1", si: "would rather (…න්න වඩා කැමතියි)", formula: "S + would rather + V1  |  Would + S + rather + V1?  |  S + would rather not + V1" },
] as const;
export type WouldId = (typeof WOULD)[number]["id"];

/** each verb gets one of the 4 would patterns, so all 4 are covered (250 each) */
export const wouldOf = (i: number) => WOULD[i % WOULD.length];

export function buildWould(verb: Verb, id: WouldId): FormRow[] {
  const { phrase, f, obj } = verbParts(verb);
  const notInf = f.inf.endsWith("න්න") || f.inf.endsWith("න") ? `${f.inf}ැතුව` : `${f.neg} නැතුව`;
  return PRONOUNS.map((p) => {
    const V = own(phrase, p);
    const S = p.en;
    const s = subj(p);
    const si = `${p.si} ${obj}`;
    const [pos, q, neg, nq] =
      id === "would"
        ? [`${S} would ${V}.`, `Would ${s} ${V}?`, `${S} wouldn't ${V}.`, `Wouldn't ${s} ${V}?`]
        : id === "would-have"
          ? [`${S} would have ${pastParticiple(V)}.`, `Would ${s} have ${pastParticiple(V)}?`, `${S} wouldn't have ${pastParticiple(V)}.`, `Wouldn't ${s} have ${pastParticiple(V)}?`]
          : id === "would-like"
            ? [`${S} would like to ${V}.`, `Would ${s} like to ${V}?`, `${S} wouldn't like to ${V}.`, `Wouldn't ${s} like to ${V}?`]
            : [`${S} would rather ${V}.`, `Would ${s} rather ${V}?`, `${S} would rather not ${V}.`, `Wouldn't ${s} rather ${V}?`];
    const sis =
      id === "would"
        ? [`${si}${f.fut}.`, `${si}${f.fut}ද?`, `${si}${f.neg} නැහැ.`, `${si}${f.neg} නැද්ද?`]
        : id === "would-have"
          ? [`${si}${f.inf} තිබුණා.`, `${si}${f.inf} තිබුණාද?`, `${si}${f.neg} නැති වෙන්න තිබුණා.`, `${si}${f.inf} තිබුණේ නැද්ද?`]
          : id === "would-like"
            ? [`${si}${f.inf} කැමතියි.`, `${si}${f.inf} කැමතිද?`, `${si}${f.inf} කැමති නැහැ.`, `${si}${f.inf} කැමති නැද්ද?`]
            : [`${si}${f.inf} වඩා කැමතියි.`, `${si}${f.inf} වඩා කැමතිද?`, `${si}${notInf} ඉන්න වඩා කැමතියි.`, `${si}${f.inf} වඩා කැමති නැද්ද?`];
    return { pronoun: S, pronounSi: p.si, cells: [0, 1, 2, 3].map((k) => ({ en: [pos, q, neg, nq][k], si: sis[k] })) };
  });
}

/* ---------------- Used to: 4 patterns × Positive / Question / Negative / Negative question ---------------- */
export const USED = [
  { id: "used-to", name: "Used to + V1 (past habit)", si: "used to — කලින් කළ පුරුද්ද", formula: "S + used to + V1  |  Did + S + use to + V1?  |  S + didn't use to + V1" },
  { id: "be-used", name: "Be used to + V-ing (now)", si: "be used to — දැන් පුරුදුයි", formula: "S + am/is/are + used to + V-ing  |  Am/Is/Are + S + used to + V-ing?" },
  { id: "was-used", name: "Was / were used to + V-ing (past)", si: "was used to — කලින් පුරුදුව සිටියා", formula: "S + was/were + used to + V-ing  |  Was/Were + S + used to + V-ing?" },
  { id: "get-used", name: "Get used to + V-ing (future)", si: "get used to — පුරුදු වෙනවා", formula: "S + will get used to + V-ing  |  Will + S + get used to + V-ing?" },
] as const;
export type UsedId = (typeof USED)[number]["id"];
export const usedOf = (i: number) => USED[i % USED.length];

const isnt = (be: string) => (be === "is" ? "isn't" : "aren't");
const wasnt = (was: string) => (was === "was" ? "wasn't" : "weren't");
const cap = (x: string) => x[0].toUpperCase() + x.slice(1);

export function buildUsed(verb: Verb, id: UsedId): FormRow[] {
  const { phrase, f, obj } = verbParts(verb);
  return PRONOUNS.map((p) => {
    const V = own(phrase, p);
    const Vi = ing(V);
    const S = p.en;
    const s = subj(p);
    const si = `${p.si} ${obj}`;
    const [pos, q, neg, nq] =
      id === "used-to"
        ? [`${S} used to ${V}.`, `Did ${s} use to ${V}?`, `${S} didn't use to ${V}.`, `Didn't ${s} use to ${V}?`]
        : id === "be-used"
          ? [`${S} ${p.be} used to ${Vi}.`, `${cap(p.be)} ${s} used to ${Vi}?`, `${S} ${p.be} not used to ${Vi}.`, p.en === "I" ? `Am I not used to ${Vi}?` : `${cap(isnt(p.be))} ${s} used to ${Vi}?`]
          : id === "was-used"
            ? [`${S} ${p.was} used to ${Vi}.`, `${cap(p.was)} ${s} used to ${Vi}?`, `${S} ${wasnt(p.was)} used to ${Vi}.`, `${cap(wasnt(p.was))} ${s} used to ${Vi}?`]
            : [`${S} will get used to ${Vi}.`, `Will ${s} get used to ${Vi}?`, `${S} won't get used to ${Vi}.`, `Won't ${s} get used to ${Vi}?`];
    const sis =
      id === "used-to"
        ? [`${p.si} කලින් ${obj}${verb.siPast}.`, `${p.si} කලින් ${obj}${verb.siPast}ද?`, `${p.si} කලින් ${obj}${f.pastNeg} නැහැ.`, `${p.si} කලින් ${obj}${f.pastNeg} නැද්ද?`]
        : id === "be-used"
          ? [`${si}${f.inf} පුරුදුයි.`, `${si}${f.inf} පුරුදුද?`, `${si}${f.inf} පුරුදු නැහැ.`, `${si}${f.inf} පුරුදු නැද්ද?`]
          : id === "was-used"
            ? [`${si}${f.inf} පුරුදුව හිටියා.`, `${si}${f.inf} පුරුදුව හිටියාද?`, `${si}${f.inf} පුරුදුව හිටියේ නැහැ.`, `${si}${f.inf} පුරුදුව හිටියේ නැද්ද?`]
            : [`${si}${f.inf} පුරුදු වෙයි.`, `${si}${f.inf} පුරුදු වෙයිද?`, `${si}${f.inf} පුරුදු වෙන්නේ නැහැ.`, `${si}${f.inf} පුරුදු වෙන්නේ නැද්ද?`];
    return { pronoun: S, pronounSi: p.si, cells: [0, 1, 2, 3].map((k) => ({ en: [pos, q, neg, nq][k], si: sis[k] })) };
  });
}
