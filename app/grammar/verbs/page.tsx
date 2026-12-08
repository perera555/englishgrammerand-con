import PdfBar from "@/components/PdfBar";
import VerbExplorer from "@/components/VerbExplorer";
import { VERBS, TENSES } from "@/lib/verbs";

export const metadata = { title: "1000 Verbs – English Master 3D" };

export default function VerbsPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="title-3d text-4xl">{VERBS.length} Verbs · Every Pattern</h1>
        <p className="si" style={{ color: "var(--muted)" }}>
          ක්‍රියා පද {VERBS.length} — කාල {TENSES.length} × සර්වනාම 7 × රටා 4 (ධනාත්මක, ප්‍රශ්න, නිෂේධ, නිෂේධ ප්‍රශ්න)
        </p>
      </header>
      <PdfBar kind="verbs" />
      <VerbExplorer items={VERBS} kind="verb" />
    </div>
  );
}
