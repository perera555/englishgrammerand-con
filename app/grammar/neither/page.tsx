import EitherExplorer from "@/components/EitherExplorer";
import PageHeader from "@/components/PageHeader";
import Tr from "@/components/Tr";
import { VERBS } from "@/lib/verbs";
import { pickVerbs, PATTERNS } from "@/lib/either";

export const metadata = { title: "Neither – 250 verbs, all tenses – English Master 3D" };

export default function NeitherPage() {
  const items = pickVerbs(VERBS, "neither");
  const total = (items.length * PATTERNS * 7).toLocaleString();
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={{ en: "…, and neither do I", si: "…, මමත් නැහැ" }}
        title={{ en: `Neither · ${items.length} verbs · all tenses`, si: `Neither · ක්‍රියා පද ${items.length} · සියලු කාල` }}
        text={{
          en: `Use "neither + helper verb + subject" to agree with a negative sentence. ${items.length} verbs × 7 pronouns × ${PATTERNS} tenses and modals = ${total} sentences, each with its Sinhala meaning.`,
          si: `නිෂේධ වාක්‍යයකට එකඟ වීමට "neither + සහායක ක්‍රියාව + කර්තෘ" යොදන්න. ක්‍රියා පද ${items.length} × සර්වනාම 7 × කාල/ප්‍රකාර ${PATTERNS} = වාක්‍ය ${total}, සිංහල තේරුම සමඟ.`,
        }}
      />
      <div className="flex flex-wrap gap-2">
        {["neither do / does + S", "neither am / is / are + S", "neither have / has + S", "neither did + S", "neither was / were + S", "neither had + S", "neither will + S", "neither can + S", "neither could + S", "neither should + S"].map((c) => (
          <code key={c} className="chip">{c}</code>
        ))}
      </div>
      <a className="btn3d gold sm" href="/grammar/print/all" target="_blank">📚 <Tr en="All-in-one PDF (everything in one book)" si="සියල්ල එක PDF පොතක" /></a>
      <EitherExplorer items={items} kind="neither" />
    </div>
  );
}
