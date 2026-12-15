import EitherExplorer from "@/components/EitherExplorer";
import PageHeader from "@/components/PageHeader";
import Tr from "@/components/Tr";
import { VERBS } from "@/lib/verbs";
import { pickIfVerbs, WOULD } from "@/lib/ifwould";

export const metadata = { title: "Would – 1000 tables – English Master 3D" };

export default function WouldPage() {
  const items = pickIfVerbs(VERBS);
  const total = (items.length * 4 * 28).toLocaleString();
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={{ en: "Would · all uses", si: "Would · සියලු භාවිත" }}
        title={{ en: `Would · ${items.length} verbs`, si: `Would · ක්‍රියා පද ${items.length}` }}
        text={{
          en: `Every verb in all 4 patterns — would, would have, would like to, would rather. ${items.length} verbs × 4 patterns × 7 pronouns × 4 forms = ${total} sentences, each with its Sinhala meaning.`,
          si: `සෑම ක්‍රියා පදයක්ම රටා 4 න් — would, would have, would like to, would rather. ක්‍රියා පද ${items.length} × රටා 4 × සර්වනාම 7 × ආකාර 4 = වාක්‍ය ${total}, සිංහල තේරුම සමඟ.`,
        }}
      />
      <div className="grid sm:grid-cols-2 gap-3">
        {WOULD.map((w) => (
          <div key={w.id} className="card3d p-4 space-y-1">
            <div className="font-bold">{w.name}</div>
            <div className="si text-sm" style={{ color: "var(--si)" }}>{w.si}</div>
            <code className="text-xs">{w.formula}</code>
          </div>
        ))}
      </div>
      <a className="btn3d gold sm" href="/grammar/print/all" target="_blank">📚 <Tr en="All-in-one PDF (everything in one book)" si="සියල්ල එක PDF පොතක" /></a>
      <EitherExplorer items={items} kind="would" />
    </div>
  );
}
