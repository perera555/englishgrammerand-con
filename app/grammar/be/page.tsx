import PdfBar from "@/components/PdfBar";
import BeExplorer from "@/components/BeExplorer";
import { BE_LIST } from "@/lib/be";

export const metadata = { title: "Verb To Be – 1000+ sentence tables – English Master 3D" };

export default function BePage() {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="title-3d text-4xl">Verb To Be · {BE_LIST.length} Tables</h1>
        <p className="si" style={{ color: "var(--muted)" }}>
          am / is / are — වචන {BE_LIST.length} × සර්වනාම 7 (I, we, you, he, she, it, they) × රටා 4 = වාක්‍ය {BE_LIST.length * 28}
        </p>
        <div className="flex flex-wrap gap-2">
          <code className="chip">I + am</code>
          <code className="chip">he / she / it + is</code>
          <code className="chip">we / you / they + are</code>
          <code className="chip">Am I not …? · Isn&apos;t he …? · Aren&apos;t we …?</code>
        </div>
      </header>
      <PdfBar kind="be" />
      <BeExplorer items={BE_LIST} />
    </div>
  );
}
