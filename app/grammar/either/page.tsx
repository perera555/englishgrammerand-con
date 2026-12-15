import EitherExplorer from "@/components/EitherExplorer";
import PageHeader from "@/components/PageHeader";
import Tr from "@/components/Tr";
import { VERBS } from "@/lib/verbs";
import { pickVerbs, PATTERNS } from "@/lib/either";

export const metadata = { title: "Either – 250 verbs, all tenses – English Master 3D" };

export default function EitherPage() {
  const items = pickVerbs(VERBS, "either");
  const total = (items.length * PATTERNS * 7).toLocaleString();
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={{ en: "Negative + either", si: "නිෂේධ + either" }}
        title={{ en: `Either · ${items.length} verbs · all tenses`, si: `Either · ක්‍රියා පද ${items.length} · සියලු කාල` }}
        text={{
          en: `Use "either" at the end of a negative sentence to mean "also not". ${items.length} verbs × 7 pronouns × ${PATTERNS} tenses and modals = ${total} sentences, each with its Sinhala meaning.`,
          si: `"also not" (…ත් නැහැ) යන අර්ථයට නිෂේධ වාක්‍යයක අගට "either" යොදන්න. ක්‍රියා පද ${items.length} × සර්වනාම 7 × කාල/ප්‍රකාර ${PATTERNS} = වාක්‍ය ${total}, සිංහල තේරුම සමඟ.`,
        }}
      />
      <div className="flex flex-wrap gap-2">
        {["S + don't/doesn't + V1 + either", "S + am/is/are not + V-ing + either", "S + haven't/hasn't + V3 + either", "S + didn't + V1 + either", "S + wasn't/weren't + V-ing + either", "S + hadn't + V3 + either", "S + won't + V1 + either", "S + can't / couldn't / shouldn't + V1 + either"].map((c) => (
          <code key={c} className="chip">{c}</code>
        ))}
      </div>
      <a className="btn3d gold sm" href="/grammar/print/all" target="_blank">📚 <Tr en="All-in-one PDF (everything in one book)" si="සියල්ල එක PDF පොතක" /></a>
      <EitherExplorer items={items} kind="either" />
    </div>
  );
}
