import PdfBar from "@/components/PdfBar";
import BeExplorer from "@/components/BeExplorer";
import PageHeader from "@/components/PageHeader";
import { BE_LIST } from "@/lib/be";
import { BE_TENSES } from "@/lib/be/engine";

export const metadata = { title: "Verb To Be – 1000+ sentence tables – English Master 3D" };

export default function BePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={{ en: "am / is / are", si: "am / is / are" }}
        title={{ en: `Verb To Be · ${BE_LIST.length} tables`, si: `'වීම' ක්‍රියාව · වගු ${BE_LIST.length}` }}
        text={{
          en: `Every word in ${BE_TENSES.length} tenses — I am sad → I was sad → I have been sad → … ${BE_LIST.length} words × ${BE_TENSES.length} tenses × 7 pronouns × 4 patterns = ${(BE_LIST.length * 28 * BE_TENSES.length).toLocaleString()} sentences, each with its Sinhala meaning.`,
          si: `සෑම වචනයක්ම කාල ${BE_TENSES.length} කින් — I am sad → I was sad → I have been sad → … වචන ${BE_LIST.length} × කාල ${BE_TENSES.length} × සර්වනාම 7 × රටා 4 = වාක්‍ය ${(BE_LIST.length * 28 * BE_TENSES.length).toLocaleString()}, සිංහල තේරුම සමඟ.`,
        }}
      />
      <div className="flex flex-wrap gap-2">
        {BE_TENSES.map((T) => (
          <code key={T.id} className="chip">{T.formula}</code>
        ))}
      </div>
      <PdfBar kind="be" />
      <BeExplorer items={BE_LIST} />
    </div>
  );
}
