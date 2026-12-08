import PdfBar from "@/components/PdfBar";
import VerbExplorer from "@/components/VerbExplorer";
import { IDIOM_LIST } from "@/lib/verbs";

export const metadata = { title: "Idioms – English Master 3D" };

export default function IdiomsPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="title-3d text-4xl">{IDIOM_LIST.length} Idioms · Every Pattern</h1>
        <p className="si" style={{ color: "var(--muted)" }}>වාග් ප්‍රයෝග — එක් එක් වාක්‍යය සර්වනාම 7 සහ රටා 4 සමඟ</p>
      </header>
      <PdfBar kind="idioms" />
      <VerbExplorer items={IDIOM_LIST} kind="idiom" />
    </div>
  );
}
