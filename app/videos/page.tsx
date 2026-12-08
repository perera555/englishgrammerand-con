import VideosHub, { type Reel } from "@/components/VideosHub";
import { BOOKS, FLIGHT_BOOK } from "@/lib/books";

export const metadata = { title: "Conversation Videos – English Master 3D" };

export default function VideosPage() {
  const reels: Reel[] = [...BOOKS, FLIGHT_BOOK].flatMap((b) =>
    b.conversations.map((c) => ({ id: c.id, title: c.title, si: c.si, level: b.level, color: b.color, lines: c.lines })),
  );
  return <VideosHub reels={reels} />;
}
