import PdfBar from "@/components/PdfBar";
import VerbExplorer from "@/components/VerbExplorer";
import { PHRASE_LIST } from "@/lib/verbs";

export const metadata = { title: "Phrases – English Master 3D" };

export default function PhrasesPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="title-3d text-4xl">{PHRASE_LIST.length} Everyday Phrases · Every Pattern</h1>
        <p className="si" style={{ color: "var(--muted)" }}>එදිනෙදා වාක්‍ය ඛණ්ඩ — සර්වනාම 7 × රටා 4 × කාල 18</p>
      </header>
      <PdfBar kind="phrases" />
      <VerbExplorer items={PHRASE_LIST} kind="phrase" />
    </div>
  );
}
