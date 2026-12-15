import EitherExplorer from "@/components/EitherExplorer";
import PageHeader from "@/components/PageHeader";
import Tr from "@/components/Tr";
import { VERBS } from "@/lib/verbs";
import { pickIfVerbs, USED } from "@/lib/ifwould";

export const metadata = { title: "Used to – 1000 tables – English Master 3D" };

export default function UsedToPage() {
  const items = pickIfVerbs(VERBS);
  const total = (items.length * 4 * 28).toLocaleString();
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={{ en: "Used to · all uses", si: "Used to · සියලු භාවිත" }}
        title={{ en: `Used to · ${items.length} verbs`, si: `Used to · ක්‍රියා පද ${items.length}` }}
        text={{
          en: `Every verb in all 4 patterns — used to, be used to, was used to, get used to. ${items.length} verbs × 4 patterns × 7 pronouns × 4 forms = ${total} sentences, each with its Sinhala meaning.`,
          si: `සෑම ක්‍රියා පදයක්ම රටා 4 න් — used to, be used to, was used to, get used to. ක්‍රියා පද ${items.length} × රටා 4 × සර්වනාම 7 × ආකාර 4 = වාක්‍ය ${total}, සිංහල තේරුම සමඟ.`,
        }}
      />
      <div className="grid sm:grid-cols-2 gap-3">
        {USED.map((w) => (
          <div key={w.id} className="card3d p-4 space-y-1">
            <div className="font-bold">{w.name}</div>
            <div className="si text-sm" style={{ color: "var(--si)" }}>{w.si}</div>
            <code className="text-xs">{w.formula}</code>
          </div>
        ))}
      </div>
      <a className="btn3d gold sm" href="/grammar/print/all" target="_blank">📚 <Tr en="All-in-one PDF (everything in one book)" si="සියල්ල එක PDF පොතක" /></a>
      <EitherExplorer items={items} kind="used" />
    </div>
  );
}
