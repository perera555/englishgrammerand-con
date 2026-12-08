import PdfBar from "@/components/PdfBar";
import VerbExplorer from "@/components/VerbExplorer";
import PageHeader from "@/components/PageHeader";
import { VERBS, TENSES } from "@/lib/verbs";

export const metadata = { title: "1000 Verbs – English Master 3D" };

export default function VerbsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={{ en: "Every pattern", si: "සියලු රටා" }}
        title={{ en: `${VERBS.length} Verbs`, si: `ක්‍රියා පද ${VERBS.length}` }}
        text={{
          en: `${TENSES.length} tenses × 7 pronouns × 4 patterns (positive, question, negative, negative question) — with Sinhala meanings.`,
          si: `කාල ${TENSES.length} × සර්වනාම 7 × රටා 4 (ධනාත්මක, ප්‍රශ්න, නිෂේධ, නිෂේධ ප්‍රශ්න) — සිංහල තේරුම් සමඟ.`,
        }}
      />
      <PdfBar kind="verbs" />
      <VerbExplorer items={VERBS} kind="verb" />
    </div>
  );
}
