import { parseBe } from "./engine";
import { BE1 } from "./data1";
import { BE2 } from "./data2";
import { BE3 } from "./data3";
import { BE4 } from "./data4";
import { BE5 } from "./data5";

export const BE_LIST = parseBe(BE1, BE2, BE3, BE4, BE5);
export * from "./engine";
