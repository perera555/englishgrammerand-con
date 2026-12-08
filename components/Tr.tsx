import type { ReactNode } from "react";

/**
 * Bilingual text. Both versions are rendered; CSS shows the one matching
 * <html data-lang>, so it works in server components and static pages.
 */
export default function Tr({ en, si }: { en: ReactNode; si: ReactNode }) {
  return (
    <>
      <span className="l-en">{en}</span>
      <span className="l-si si">{si}</span>
    </>
  );
}
