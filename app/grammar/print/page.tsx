import PrintButton from "@/components/PrintButton";
import { PrintCover, paper } from "@/components/PrintTables";
import { TOPICS } from "@/lib/grammar";
import GrammarGuidePrint from "@/components/GrammarGuidePrint";

export const metadata = { title: "Grammar Guide (Print) – English Master 3D" };

export default function GrammarPrint() {
  return (
    <div className="print-root" style={paper}>
      <div className="no-print flex justify-end mb-4">
        <PrintButton />
      </div>
      <PrintCover
        icon="📘"
        title="Complete Grammar Guide"
        subtitle={`${TOPICS.length} topics · all tenses · I, we, you, he, she, it, they`}
        si="සම්පූර්ණ ඉංග්‍රීසි ව්‍යාකරණ — සිංහල තේරුම් සමඟ"
      />
      <section className="print-page">
        <h2 style={{ fontSize: 24, fontWeight: 800 }}>Contents · පටුන</h2>
        <ol style={{ columns: 2, gap: 32, fontSize: 14, lineHeight: 1.8 }}>
          {TOPICS.map((t) => (
            <li key={t.id}>{t.title} — <span className="si" style={{ color: "#8a5a00" }}>{t.si}</span></li>
          ))}
        </ol>
      </section>

      <GrammarGuidePrint />
    </div>
  );
}
