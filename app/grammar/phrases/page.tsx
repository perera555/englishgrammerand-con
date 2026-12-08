import PdfBar from "@/components/PdfBar";
import VerbExplorer from "@/components/VerbExplorer";
import PageHeader from "@/components/PageHeader";
import { PHRASE_LIST } from "@/lib/verbs";

export const metadata = { title: "Phrases – English Master 3D" };

export default function PhrasesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={{ en: "Everyday English", si: "එදිනෙදා ඉංග්‍රීසි" }}
        title={{ en: `${PHRASE_LIST.length} Phrases`, si: `වාක්‍ය ඛණ්ඩ ${PHRASE_LIST.length}` }}
        text={{
          en: "Useful everyday phrases in 18 tenses, for all 7 pronouns and 4 patterns.",
          si: "ප්‍රයෝජනවත් එදිනෙදා වාක්‍ය ඛණ්ඩ — කාල 18, සර්වනාම 7 සහ රටා 4 සමඟ.",
        }}
      />
      <PdfBar kind="phrases" />
      <VerbExplorer items={PHRASE_LIST} kind="phrase" />
    </div>
  );
}