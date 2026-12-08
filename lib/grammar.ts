import { PRONOUNS, type TenseId } from "./verbs/engine";
import { buildBe, parseBe } from "./be/engine";
import type { FormRow } from "@/components/FormTable";

export type Topic = {
  id: string;
  title: string;
  si: string;
  explain: string;
  explainSi: string;
  formula?: string[];
  tenses?: TenseId[]; // shows the live pronoun × form generator
  examples: [string, string][];
  table?: { head: string[]; rows: string[][] }; // simple reference table
  forms?: { first?: string; rows: FormRow[] }; // Positive / Positive Question / Negative / Negative Question
};

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const lower = (S: string) => (S === "I" ? "I" : S.toLowerCase());
const row = (pronoun: string, pronounSi: string, en: string[], si: string[]): FormRow => ({
  pronoun,
  pronounSi,
  cells: en.map((e, i) => ({ en: e, si: si[i] })),
});

const BE_ROWS = buildBe(parseBe("happy|සතුටින්")[0]);

const WAS_ROWS = PRONOUNS.map((p) => {
  const S = p.en, s = lower(S), wn = p.was === "was" ? "Wasn't" : "Weren't";
  const x = `${p.si} ගෙදර`;
  return row(S, p.si,
    [`${S} ${p.was} at home.`, `${cap(p.was)} ${s} at home?`, `${S} ${p.was} not at home.`, `${wn} ${s} at home?`],
    [`${x} හිටියා.`, `${x} හිටියාද?`, `${x} හිටියේ නැහැ.`, `${x} හිටියේ නැද්ද?`]);
});

const HAVE_ROWS = PRONOUNS.map((p) => {
  const S = p.en, s = lower(S), dn = p.do === "does" ? "doesn't" : "don't";
  const x = `${p.dat} කාර් එකක්`;
  return row(S, p.si,
    [`${S} ${p.have} a car.`, `${cap(p.do)} ${s} have a car?`, `${S} ${dn} have a car.`, `${cap(dn)} ${s} have a car?`],
    [`${x} තියෙනවා.`, `${x} තියෙනවාද?`, `${x} නැහැ.`, `${x} නැද්ද?`]);
});

const USED_ROWS = PRONOUNS.map((p) => {
  const S = p.en, s = lower(S);
  const o = S === "It" ? "" : " cricket";
  const x = S === "It" ? `${p.si} කලින් සෙල්ලම් ක` : `${p.si} කලින් ක්‍රිකට් ගැහු`;
  const [pa, pn] = S === "It" ? ["ළා", "ළේ"] : ["වා", "වේ"];
  return row(S, p.si,
    [`${S} used to play${o}.`, `Did ${s} use to play${o}?`, `${S} didn't use to play${o}.`, `Didn't ${s} use to play${o}?`],
    [`${x}${pa}.`, `${x}${pa}ද?`, `${x}${pn} නැහැ.`, `${x}${pn} නැද්ද?`]);
});

const THERE_ROWS: FormRow[] = [
  row("Singular", "ඒකවචන",
    ["There is a cat.", "Is there a cat?", "There isn't a cat.", "Isn't there a cat?"],
    ["පූසෙක් ඉන්නවා.", "පූසෙක් ඉන්නවාද?", "පූසෙක් නැහැ.", "පූසෙක් නැද්ද?"]),
  row("Plural", "බහුවචන",
    ["There are two cats.", "Are there two cats?", "There aren't two cats.", "Aren't there two cats?"],
    ["පූසෝ දෙන්නෙක් ඉන්නවා.", "පූසෝ දෙන්නෙක් ඉන්නවාද?", "පූසෝ දෙන්නෙක් නැහැ.", "පූසෝ දෙන්නෙක් නැද්ද?"]),
  row("Past", "අතීත",
    ["There was a party.", "Was there a party?", "There wasn't a party.", "Wasn't there a party?"],
    ["සාදයක් තිබුණා.", "සාදයක් තිබුණාද?", "සාදයක් තිබුණේ නැහැ.", "සාදයක් තිබුණේ නැද්ද?"]),
];

export const TOPICS: Topic[] = [
  {
    id: "be", title: "Verb To Be (am / is / are)", si: "'වීම' ක්‍රියාව (am / is / are)",
    explain: "Use am with I, is with he/she/it, and are with we/you/they to describe states, feelings, places and jobs.",
    explainSi: "I සමඟ am, he/she/it සමඟ is, we/you/they සමඟ are භාවිතා කරයි. තත්ත්වය, හැඟීම්, ස්ථාන සහ රැකියා විස්තර කිරීමට.",
    formula: ["S + am/is/are + complement", "Am/Is/Are + S + complement?", "S + am/is/are + not + complement"],
    forms: { rows: BE_ROWS },
    examples: [["She is a teacher.", "ඇය ගුරුවරියක්."], ["We are in Kandy.", "අපි මහනුවර ඉන්නවා."], ["Is it cold today?", "අද සීතලද?"]],
  },
  {
    id: "was", title: "Was / Were (Past of To Be)", si: "Was / Were (අතීත 'වීම')",
    explain: "Was is used with I/he/she/it and were with we/you/they to talk about the past.",
    explainSi: "අතීතය ගැන කතා කිරීමට I/he/she/it සමඟ was ද, we/you/they සමඟ were ද භාවිතා කරයි.",
    formula: ["S + was/were + complement", "Was/Were + S + complement?"],
    forms: { rows: WAS_ROWS },
    examples: [["I was tired yesterday.", "මම ඊයේ මහන්සියෙන් හිටියා."], ["Were they at school?", "ඔවුන් පාසලේ හිටියාද?"]],
  },
  {
    id: "have", title: "Have / Has (Possession)", si: "Have / Has (අයිතිය)",
    explain: "Have shows possession. Use has with he/she/it. In questions and negatives use do/does + have.",
    explainSi: "Have අයිතිය පෙන්වයි. he/she/it සමඟ has. ප්‍රශ්න සහ නිෂේධවල do/does + have.",
    forms: { rows: HAVE_ROWS },
    examples: [["She has two brothers.", "ඇයට සහෝදරයන් දෙදෙනෙක් ඉන්නවා."], ["Do you have a pen?", "ඔබ ළඟ පෑනක් තියෙනවද?"]],
  },
  {
    id: "present", title: "Present Tenses (4)", si: "වර්තමාන කාල (4)",
    explain: "Present Simple: habits & facts. Present Continuous: actions happening now. Present Perfect: past actions with present results. Present Perfect Continuous: actions that started in the past and continue now.",
    explainSi: "සරල වර්තමාන: පුරුදු සහ සත්‍ය කරුණු. අඛණ්ඩ වර්තමාන: දැන් සිදුවන ක්‍රියා. පූර්ණ වර්තමාන: වර්තමානයට බලපාන අතීත ක්‍රියා. පූර්ණ අඛණ්ඩ වර්තමාන: අතීතයේ පටන් ගෙන දැනුත් සිදුවන ක්‍රියා.",
    tenses: ["ps", "pc", "pp", "ppc"],
    examples: [["Water boils at 100°C.", "ජලය සෙල්සියස් අංශක 100 දී නටනවා."], ["I have lived here for five years.", "මම මෙහෙ අවුරුදු පහක් ජීවත් වෙනවා."]],
  },
  {
    id: "past", title: "Past Tenses (4)", si: "අතීත කාල (4)",
    explain: "Past Simple: finished actions. Past Continuous: actions in progress in the past. Past Perfect: an action before another past action. Past Perfect Continuous: duration before a past moment.",
    explainSi: "සරල අතීත: අවසන් වූ ක්‍රියා. අඛණ්ඩ අතීත: අතීතයේ සිදුවෙමින් තිබූ ක්‍රියා. පූර්ණ අතීත: වෙනත් අතීත ක්‍රියාවකට පෙර සිදු වූ ක්‍රියා. පූර්ණ අඛණ්ඩ අතීත: අතීත මොහොතකට පෙර පැවති කාලය.",
    tenses: ["pa", "pac", "pap", "papc"],
    examples: [["When I arrived, the bus had left.", "මම එද්දී බස් එක පිටත් වෙලා තිබුණා."], ["I was cooking when you called.", "ඔයා කෝල් කරද්දී මම උයමින් හිටියා."]],
  },
  {
    id: "future", title: "Future Tenses (4) + Going to", si: "අනාගත කාල (4) + Going to",
    explain: "Future Simple: decisions, promises, predictions. Going to: plans. Future Continuous: actions in progress at a future time. Future Perfect: completed before a future time. Future Perfect Continuous: duration up to a future time.",
    explainSi: "සරල අනාගත: තීරණ, පොරොන්දු, අනාවැකි. Going to: සැලසුම්. අඛණ්ඩ අනාගත: අනාගත මොහොතක සිදුවෙමින් පවතින ක්‍රියා. පූර්ණ අනාගත: අනාගත කාලයකට පෙර අවසන් වන ක්‍රියා.",
    tenses: ["fu", "gt", "fuc", "fup", "fupc"],
    examples: [["I'll help you.", "මම ඔයාට උදව් කරන්නම්."], ["We're going to visit Galle.", "අපි ගාල්ල බලන්න යනවා."]],
  },
  {
    id: "modals", title: "Modal Verbs", si: "ප්‍රකාර ක්‍රියා (Modal Verbs)",
    explain: "Modals (can, could, should, must, may, might, would) come before the base verb. They never take -s and use no do/does.",
    explainSi: "Modal ක්‍රියා මූල ක්‍රියාවට පෙර යෙදේ. ඒවාට -s එකතු නොවන අතර do/does අවශ්‍ය නැත.",
    tenses: ["ca", "co", "sh", "ht", "wl"],
    examples: [["You must wear a helmet.", "ඔබ හිස්වැස්මක් පැළඳිය යුතුයි."], ["It might rain later.", "පස්සේ වහින්න පුළුවන්."], ["May I come in?", "මට ඇතුළට එන්න පුළුවන්ද?"]],
  },
  {
    id: "articles", title: "Articles (a / an / the)", si: "උපපද (a / an / the)",
    explain: "Use a before consonant sounds, an before vowel sounds, and the for specific or already-known things.",
    explainSi: "ව්‍යඤ්ජන ශබ්දයකට පෙර a, ස්වර ශබ්දයකට පෙර an, නිශ්චිත හෝ දැනටමත් දන්නා දේට the.",
    examples: [["I saw a cat.", "මම පූසෙක් දැක්කා."], ["She ate an apple.", "ඇය ඇපල් ගෙඩියක් කෑවා."], ["The cat was black.", "ඒ පූසා කළු පාටයි."], ["He is an honest man.", "ඔහු අවංක මිනිසෙක්."]],
  },
  {
    id: "nouns", title: "Nouns: Singular, Plural, Countable & Uncountable", si: "නාම පද: ඒකවචන, බහුවචන, ගණන් කළ හැකි සහ නොහැකි",
    explain: "Most plurals add -s or -es. Some are irregular (man → men). Uncountable nouns (water, money, advice) have no plural and use much/some.",
    explainSi: "බොහෝ බහුවචන -s හෝ -es එකතු කරයි. සමහර ඒවා අක්‍රමවත් (man → men). ගණන් කළ නොහැකි නාම (water, money) බහුවචන නැත; much/some යොදයි.",
    examples: [["two boxes", "පෙට්ටි දෙකක්"], ["three children", "ළමයි තුන්දෙනෙක්"], ["How much money do you have?", "ඔබ ළඟ සල්ලි කොච්චර තියෙනවද?"], ["How many books do you have?", "ඔබ ළඟ පොත් කීයක් තියෙනවද?"]],
  },
  {
    id: "pronouns", title: "Pronouns", si: "සර්වනාම",
    explain: "Subject (I, you, he...), object (me, you, him...), possessive adjective (my, your, his...), possessive pronoun (mine, yours...), reflexive (myself...).",
    explainSi: "කර්තෘ (I, he), කර්ම (me, him), අයිතිය පෙන්වන විශේෂණ (my, his), අයිතිය පෙන්වන සර්වනාම (mine, his), ආත්මාර්ථ (myself).",
    table: {
      head: ["Subject", "Object", "Possessive adj.", "Possessive pron.", "Reflexive", "සිංහල"],
      rows: [
        ["I", "me", "my", "mine", "myself", "මම / මාව / මගේ"],
        ["we", "us", "our", "ours", "ourselves", "අපි / අපිව / අපේ"],
        ["you", "you", "your", "yours", "yourself", "ඔබ / ඔබව / ඔබේ"],
        ["he", "him", "his", "his", "himself", "ඔහු / ඔහුව / ඔහුගේ"],
        ["she", "her", "her", "hers", "herself", "ඇය / ඇයව / ඇයගේ"],
        ["it", "it", "its", "—", "itself", "එය / එයව / එහි"],
        ["they", "them", "their", "theirs", "themselves", "ඔවුන් / ඔවුන්ව / ඔවුන්ගේ"],
      ],
    },
    examples: [["This book is mine.", "මේ පොත මගේ."], ["She hurt herself.", "ඇය තමාටම තුවාල කරගත්තා."]],
  },
  {
    id: "adjectives", title: "Adjectives & Comparison", si: "විශේෂණ සහ සංසන්දනය",
    explain: "Short adjectives add -er/-est (tall, taller, tallest). Long adjectives use more/most (more beautiful). Irregular: good-better-best, bad-worse-worst.",
    explainSi: "කෙටි විශේෂණ -er/-est එකතු කරයි. දිගු විශේෂණ more/most යොදයි. අක්‍රමවත්: good-better-best.",
    examples: [["Ravi is taller than Nimal.", "රවී නිමල්ට වඩා උසයි."], ["This is the most beautiful beach.", "මේ තමයි ලස්සනම වෙරළ."], ["My phone is better than yours.", "මගේ ෆෝන් එක ඔයාගේ එකට වඩා හොඳයි."]],
  },
  {
    id: "adverbs", title: "Adverbs & Frequency", si: "ක්‍රියා විශේෂණ සහ සංඛ්‍යාතය",
    explain: "Adverbs describe how, when, where or how often. Frequency adverbs (always, usually, often, sometimes, rarely, never) go before the main verb but after be.",
    explainSi: "ක්‍රියා විශේෂණ කෙසේද, කවදාද, කොහේද, කොපමණ වාරයක්ද යන්න විස්තර කරයි. සංඛ්‍යාත ක්‍රියා විශේෂණ ප්‍රධාන ක්‍රියාවට පෙර, be ට පසු යෙදේ.",
    examples: [["She always arrives early.", "ඇය හැමවිටම කලින් එනවා."], ["He is never late.", "ඔහු කවදාවත් පරක්කු නැහැ."], ["Please speak slowly.", "කරුණාකර සෙමින් කතා කරන්න."]],
  },
  {
    id: "prepositions", title: "Prepositions (in / on / at ...)", si: "නිපාත (in / on / at ...)",
    explain: "Time: at 5 o'clock, on Monday, in May. Place: at the bus stop, on the table, in the box. Others: under, next to, between, behind, in front of.",
    explainSi: "කාලය: at 5 o'clock, on Monday, in May. ස්ථානය: at the bus stop, on the table, in the box.",
    examples: [["The book is on the table.", "පොත මේසය උඩ තියෙනවා."], ["I was born in 1999.", "මම 1999 දී උපන්නා."], ["The bank is next to the school.", "බැංකුව පාසල අසල."]],
  },
  {
    id: "conjunctions", title: "Conjunctions", si: "සම්බන්ධක",
    explain: "and (add), but (contrast), or (choice), so (result), because (reason), although (contrast), if (condition), when (time).",
    explainSi: "and (එකතු කිරීම), but (වෙනස), or (තේරීම), so (ප්‍රතිඵලය), because (හේතුව), although (තිබියදීත්).",
    examples: [["I was tired, so I slept early.", "මම මහන්සියෙන් හිටියා, ඒ නිසා කලින් නිදාගත්තා."], ["Although it rained, we played.", "වැස්සත්, අපි සෙල්ලම් කළා."]],
  },
  {
    id: "wh", title: "Question Words (Wh-)", si: "ප්‍රශ්නවාචී පද",
    explain: "What (thing), Where (place), When (time), Who (person), Why (reason), How (manner), Which (choice), Whose (owner), How much/many (amount).",
    explainSi: "What (මොකක්ද), Where (කොහෙද), When (කවදාද), Who (කවුද), Why (ඇයි), How (කොහොමද), Which (කුමක්ද), Whose (කාගේද).",
    examples: [["Where do you live?", "ඔබ ජීවත් වෙන්නේ කොහෙද?"], ["Why are you late?", "ඔබ පරක්කු ඇයි?"], ["Whose bag is this?", "මේ කාගේ බෑග් එකද?"], ["How many brothers do you have?", "ඔබට සහෝදරයන් කී දෙනෙක් ඉන්නවද?"]],
  },
  {
    id: "there", title: "There is / There are", si: "There is / There are (තියෙනවා / ඉන්නවා)",
    explain: "Use there is for one thing or uncountable nouns, there are for plurals.",
    explainSi: "එක දෙයකට හෝ ගණන් කළ නොහැකි නාමයකට there is, බහුවචනයට there are.",
    forms: { first: "", rows: THERE_ROWS },
    examples: [["There is some milk in the fridge.", "ශීතකරණයේ කිරි ටිකක් තියෙනවා."], ["Are there any questions?", "ප්‍රශ්න තියෙනවද?"]],
  },
  {
    id: "imperative", title: "Imperatives (Commands)", si: "විධාන වාක්‍ය",
    explain: "Use the base verb to give orders, instructions or advice. Use Don't for negative. Add please to be polite.",
    explainSi: "අණ, උපදෙස් දීමට මූල ක්‍රියාව යොදයි. නිෂේධයට Don't. ආචාරශීලී වීමට please.",
    examples: [["Close the door, please.", "කරුණාකර දොර වහන්න."], ["Don't touch that!", "ඒක අල්ලන්න එපා!"], ["Let's go!", "අපි යමු!"]],
  },
  {
    id: "passive", title: "Passive Voice", si: "කර්ම කාරක වාක්‍ය",
    explain: "Use be + past participle when the action is more important than who did it. Active: They built the bridge. Passive: The bridge was built.",
    explainSi: "කවුද කළේ යන්නට වඩා ක්‍රියාව වැදගත් වූ විට be + V3 යොදයි.",
    formula: ["Object + am/is/are + V3 (present)", "Object + was/were + V3 (past)", "Object + will be + V3 (future)"],
    examples: [["English is spoken worldwide.", "ඉංග්‍රීසි ලොව පුරා කතා කරනවා."], ["The letter was sent yesterday.", "ලියුම ඊයේ යැව්වා."], ["The work will be finished tomorrow.", "වැඩේ හෙට අවසන් කරනු ලැබේ."]],
  },
  {
    id: "conditionals", title: "Conditionals (If clauses)", si: "කොන්දේසි වාක්‍ය (If)",
    explain: "Zero: facts (If you heat ice, it melts). First: real future (If it rains, I will stay home). Second: unreal present (If I were rich, I would travel). Third: unreal past (If I had studied, I would have passed).",
    explainSi: "ශුන්‍ය: සත්‍ය කරුණු. පළමු: සැබෑ අනාගතය. දෙවන: සැබෑ නොවන වර්තමානය. තෙවන: සැබෑ නොවූ අතීතය.",
    formula: ["0: If + present, present", "1: If + present, will + V1", "2: If + past, would + V1", "3: If + had + V3, would have + V3"],
    examples: [["If it rains, I will stay home.", "වැස්සොත්, මම ගෙදර ඉන්නවා."], ["If I were you, I would apologise.", "මම ඔයා නම්, මම සමාව ඉල්ලනවා."], ["If I had known, I would have come.", "මම දැනගෙන හිටියා නම්, මම එනවා."]],
  },
  {
    id: "reported", title: "Reported Speech", si: "වක්‍ර කථනය",
    explain: "When reporting what someone said, move the tense one step back: am → was, will → would, can → could, present → past.",
    explainSi: "කෙනෙක් කී දේ වාර්තා කරන විට කාලය එක පියවරක් පසුපසට ගෙන යයි: am → was, will → would.",
    examples: [["He said, \"I am tired.\" → He said he was tired.", "ඔහු කිව්වා ඔහු මහන්සියි කියලා."], ["She said, \"I will call.\" → She said she would call.", "ඇය කිව්වා ඇය කෝල් කරනවා කියලා."]],
  },
  {
    id: "gerund", title: "Gerunds & Infinitives", si: "ක්‍රියා නාම සහ අසමාප්ත ක්‍රියා",
    explain: "Some verbs take -ing (enjoy, finish, avoid), others take to + verb (want, decide, hope). Some take both (like, love, start).",
    explainSi: "සමහර ක්‍රියා -ing ගනී (enjoy, finish), සමහර ඒවා to + ක්‍රියාව ගනී (want, decide).",
    examples: [["I enjoy swimming.", "මම පීනන්න කැමතියි."], ["She wants to learn English.", "ඇයට ඉංග්‍රීසි ඉගෙන ගන්න ඕන."], ["He started to cry / crying.", "ඔහු අඬන්න පටන් ගත්තා."]],
  },
  {
    id: "relative", title: "Relative Clauses (who / which / that)", si: "සම්බන්ධක වාක්‍යාංශ",
    explain: "Who for people, which for things, that for both, where for places, whose for possession.",
    explainSi: "පුද්ගලයින්ට who, දේවල්වලට which, දෙකටම that, ස්ථානවලට where, අයිතියට whose.",
    examples: [["The man who lives next door is a doctor.", "අල්ලපු ගෙදර ඉන්න මිනිහා වෛද්‍යවරයෙක්."], ["This is the house where I was born.", "මේ මම ඉපදුණු ගෙදර."]],
  },
  {
    id: "tags", title: "Question Tags", si: "ප්‍රශ්න ඇමුණුම්",
    explain: "A positive sentence takes a negative tag, and a negative sentence takes a positive tag.",
    explainSi: "ධනාත්මක වාක්‍යයකට නිෂේධ ඇමුණුමක්, නිෂේධ වාක්‍යයකට ධනාත්මක ඇමුණුමක් යෙදේ.",
    examples: [["You're coming, aren't you?", "ඔයා එනවා, නේද?"], ["She can't swim, can she?", "ඇයට පීනන්න බැහැ, නේද?"], ["They went home, didn't they?", "ඔවුන් ගෙදර ගියා, නේද?"]],
  },
  {
    id: "usedto", title: "Used to", si: "Used to (පුරුදුව තිබුණා)",
    explain: "Used to + verb describes past habits that are no longer true.",
    explainSi: "Used to + ක්‍රියාව, දැන් සත්‍ය නොවන අතීත පුරුදු විස්තර කරයි.",
    forms: { rows: USED_ROWS },
    examples: [["I used to live in Jaffna.", "මම කලින් යාපනයේ ජීවත් වුණා."]],
  },
];
