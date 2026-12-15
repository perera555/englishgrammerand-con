import EitherExplorer from "@/components/EitherExplorer";
import PageHeader from "@/components/PageHeader";
import Tr from "@/components/Tr";
import { VERBS } from "@/lib/verbs";
import { IF_FORMULA, IF_HEAD, IF_HEAD_SI, pickIfVerbs } from "@/lib/ifwould";

export const metadata = { title: "If – conditionals, 1000 tables – English Master 3D" };

export default function IfPage() {
  const items = pickIfVerbs(VERBS);
  const total = (items.length * 28).toLocaleString();
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={{ en: "Conditionals · If sentences", si: "කොන්දේසි වාක්‍ය · If" }}
        title={{ en: `If · ${items.length} tables`, si: `If · වගු ${items.length}` }}
        text={{
          en: `All 4 kinds of "if" sentence — zero, first, second and third conditional. ${items.length} verbs × 7 pronouns × 4 conditionals = ${total} sentences, each with its Sinhala meaning.`,
          si: `"If" වාක්‍ය වර්ග 4 ම — ශුන්‍ය, පළමු, දෙවන හා තෙවන කොන්දේසි. ක්‍රියා පද ${items.length} × සර්වනාම 7 × කොන්දේසි 4 = වාක්‍ය ${total}, සිංහල තේරුම සමඟ.`,
        }}
      />
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {IF_HEAD.map((h, k) => (
          <div key={h} className="card3d p-4 space-y-1">
            <div className="font-bold">{h}</div>
            <div className="si text-sm" style={{ color: "var(--si)" }}>{IF_HEAD_SI[k]}</div>
            <code className="chip">{IF_FORMULA[k]}</code>
          </div>
        ))}
      </div>
      <div className="card3d p-4 text-sm space-y-1">
        <div><b><Tr en="Mixed conditional" si="මිශ්‍ර කොන්දේසි" /></b>: <code>If + had + V3, would + V1 (now)</code></div>
        <div>If I had studied English, I would speak well now. · <span className="si" style={{ color: "var(--si)" }}>මම ඉංග්‍රීසි ඉගෙන ගෙන තිබුණා නම්, දැන් හොඳට කතා කරනවා.</span></div>
      </div>
      <a className="btn3d gold sm" href="/grammar/print/all" target="_blank">📚 <Tr en="All-in-one PDF (everything in one book)" si="සියල්ල එක PDF පොතක" /></a>
      <EitherExplorer items={items} kind="if" />
    </div>
  );
}
