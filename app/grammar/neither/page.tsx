import EitherExplorer from "@/components/EitherExplorer";
import PageHeader from "@/components/PageHeader";
import { VERBS } from "@/lib/verbs";
import { pickVerbs } from "@/lib/either";

export const metadata = { title: "Neither – 250 sentence tables – English Master 3D" };

export default function NeitherPage() {
  const items = pickVerbs(VERBS, "neither");
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={{ en: "…, and neither do I", si: "…, මමත් නැහැ" }}
        title={{ en: `Neither · ${items.length} tables`, si: `Neither · වගු ${items.length}` }}
        text={{
          en: `Use "neither + helper verb + subject" to agree with a negative sentence. ${items.length} verbs × 7 pronouns × 4 tenses = ${items.length * 28} sentences, each with its Sinhala meaning.`,
          si: `නිෂේධ වාක්‍යයකට එකඟ වීමට "neither + සහායක ක්‍රියාව + කර්තෘ" යොදන්න. ක්‍රියා පද ${items.length} × සර්වනාම 7 × කාල 4 = වාක්‍ය ${items.length * 28}, සිංහල තේරුම සමඟ.`,
        }}
      />
      <div className="flex flex-wrap gap-2">
        <code className="chip">neither + do / does + S</code>
        <code className="chip">neither + did + S</code>
        <code className="chip">neither + will + S</code>
        <code className="chip">neither + can + S</code>
      </div>
      <EitherExplorer items={items} kind="neither" />
    </div>
  );
}
