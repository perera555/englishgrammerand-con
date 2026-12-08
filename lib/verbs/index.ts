import { parseVerbs } from "./engine";
import { VERBS_1 } from "./data1";
import { VERBS_2 } from "./data2";
import { VERBS_3 } from "./data3";
import { VERBS_4 } from "./data4";
import { VERBS_5 } from "./data5";
import { IDIOMS } from "./idioms";
import { PHRASES } from "./phrases";

export const VERBS = parseVerbs([VERBS_1, VERBS_2, VERBS_3, VERBS_4, VERBS_5].join("\n"));
export const IDIOM_LIST = parseVerbs(IDIOMS);
export const PHRASE_LIST = parseVerbs(PHRASES);

export * from "./engine";
