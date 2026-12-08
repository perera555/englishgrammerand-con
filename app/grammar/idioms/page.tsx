import PdfBar from "@/components/PdfBar";
import VerbExplorer from "@/components/VerbExplorer";
import PageHeader from "@/components/PageHeader";
import { IDIOM_LIST } from "@/lib/verbs";

export const metadata = { title: "Idioms – English Master 3D" };

export default function IdiomsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={{ en: "Every pattern", si: "සියලු රටා" }}
        title={{ en: `${IDIOM_LIST.length} Idioms`, si: `වාග් ප්‍රයෝග ${IDIOM_LIST.length}` }}
        text={{
          en: "Common English idioms with their meaning — each one built into sentences for all 7 pronouns and 4 patterns.",
          si: "පොදු ඉංග්‍රීසි වාග් ප්‍රයෝග තේරුම සමඟ — සෑම එකක්ම සර්වනාම 7 සහ රටා 4 සඳහා වාක්‍යවලට ගොඩනගා ඇත.",
        }}
      />
      <PdfBar kind="idioms" />
      <VerbExplorer items={IDIOM_LIST} kind="idiom" />
    </div>
  );
}