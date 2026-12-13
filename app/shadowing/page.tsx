import PageHeader from "@/components/PageHeader";
import ShadowHub from "@/components/ShadowHub";
import type { ShadowBook } from "@/components/ShadowPractice";
import { BOOKS, FLIGHT_BOOK } from "@/lib/books";

export const metadata = { title: "Shadowing Practice – English Master 3D" };

export default function ShadowingPage() {
  // only what the practice needs (no word glosses) to keep the page light
  const books: ShadowBook[] = [...BOOKS, FLIGHT_BOOK].map((b) => ({
    n: b.n,
    title: b.title,
    level: b.level,
    color: b.color,
    conversations: b.conversations.map((c) => ({
      id: c.id,
      title: c.title,
      si: c.si,
      lines: c.lines.map((l) => ({ speaker: l.speaker, en: l.en, si: l.si })),
    })),
  }));
  const sentences = books.reduce((a, b) => a + b.conversations.reduce((x, c) => x + c.lines.length, 0), 0);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={{ en: "Listen · Repeat · Check", si: "සවන් දෙන්න · නැවත කියන්න · පරීක්ෂා කරන්න" }}
        title={{ en: "Shadowing Practice", si: "Shadowing පුහුණුව" }}
        text={{
          en: `Copy native speakers sentence by sentence: listen, speak along, then say it alone and see which words you got right. ${sentences.toLocaleString()} sentences from the conversation books, plus real videos. Use headphones for best results.`,
          si: `ස්වදේශීය කථිකයන් වාක්‍යයෙන් වාක්‍යය අනුකරණය කරන්න: සවන් දෙන්න, සමඟම කියන්න, පසුව තනියම කියා නිවැරදි වචන බලන්න. සංවාද පොත් වලින් වාක්‍ය ${sentences.toLocaleString()} ක් සහ සැබෑ වීඩියෝ. හොඳම ප්‍රතිඵල සඳහා හෙඩ්ෆෝන් භාවිත කරන්න.`,
        }}
      />
      <ShadowHub books={books} />
    </div>
  );
}
