import { parseBook, type Book } from "./parse";
import { BOOK1 } from "./book1";
import { BOOK2 } from "./book2";
import { BOOK3 } from "./book3";
import { BOOK4 } from "./book4";
import { BOOK5 } from "./book5";
import { BOOK6 } from "./book6";
import { BOOK7 } from "./book7";
import { BOOK8 } from "./book8";
import { BOOK9 } from "./book9";
import { BOOK10 } from "./book10";
import { FLIGHT } from "./flight";
import { EXTRA } from "./extra";

const META = [
  { level: "Beginner I", levelSi: "ආරම්භක I", title: "First Words & Greetings", color: "#22c55e" },
  { level: "Beginner II", levelSi: "ආරම්භක II", title: "Daily Life", color: "#10b981" },
  { level: "Elementary", levelSi: "මූලික", title: "Services & Getting Around", color: "#06b6d4" },
  { level: "Pre-Intermediate", levelSi: "පූර්ව මධ්‍යම", title: "Experiences & Opinions", color: "#3b82f6" },
  { level: "Intermediate I", levelSi: "මධ්‍යම I", title: "Work & Study", color: "#6366f1" },
  { level: "Intermediate II", levelSi: "මධ්‍යම II", title: "Real-World Situations", color: "#8b5cf6" },
  { level: "Upper-Intermediate", levelSi: "ඉහළ මධ්‍යම", title: "Debate & Persuasion", color: "#a855f7" },
  { level: "Advanced I", levelSi: "උසස් I", title: "Business English", color: "#ec4899" },
  { level: "Advanced II", levelSi: "උසස් II", title: "Society, Culture & Ideas", color: "#f43f5e" },
  { level: "Native", levelSi: "ස්වදේශීය මට්ටම", title: "Talk Like a Native", color: "#f59e0b" },
];
const RAW = [BOOK1, BOOK2, BOOK3, BOOK4, BOOK5, BOOK6, BOOK7, BOOK8, BOOK9, BOOK10];

export const BOOKS: Book[] = RAW.map((raw, i) => parseBook(i + 1, META[i], raw + (EXTRA[i + 1] ?? "")));

export const FLIGHT_BOOK: Book = parseBook(
  0,
  { level: "Travel Special", levelSi: "ගුවන් ගමන් විශේෂ", title: "✈️ Pilot & Cabin Crew Announcements", color: "#0ea5e9" },
  FLIGHT,
);
// give flight conversations unique ids
FLIGHT_BOOK.conversations.forEach((c, i) => (c.id = `flight${i + 1}`));

export function getBook(n: number) {
  return BOOKS.find((b) => b.n === n);
}

export type { Book, Conversation, Line } from "./parse";
