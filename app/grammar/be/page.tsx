import PdfBar from "@/components/PdfBar";
import BeExplorer from "@/components/BeExplorer";
import PageHeader from "@/components/PageHeader";
import { BE_LIST } from "@/lib/be";

export const metadata = { title: "Verb To Be – 1000+ sentence tables – English Master 3D" };

export default function BePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={{ en: "am / is / are", si: "am / is / are" }}
        title={{ en: `Verb To Be · ${BE_LIST.length} tables`, si: `'වීම' ක්‍රියාව · වගු ${BE_LIST.length}` }}
        text={{
          en: `${BE_LIST.length} words × 7 pronouns × 4 patterns = ${(BE_LIST.length * 28).toLocaleString()} sentences, each with its Sinhala meaning.`,
          si: `වචන ${BE_LIST.length} × සර්වනාම 7 × රටා 4 = වාක්‍ය ${(BE_LIST.length * 28).toLocaleString()}, සෑම එකකටම සිංහල තේරුම සමඟ.`,
        }}
      />
      <div className="flex flex-wrap gap-2">
        <code className="chip">I + am</code>
        <code className="chip">he / she / it + is</code>
        <code className="chip">we / you / they + are</code>
        <code className="chip">Am I not …? · Isn&apos;t he …? · Aren&apos;t we …?</code>
      </div>
      <PdfBar kind="be" />
      <BeExplorer items={BE_LIST} />
    </div>
  );
}
