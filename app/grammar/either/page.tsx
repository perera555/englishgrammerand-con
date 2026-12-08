import EitherExplorer from "@/components/EitherExplorer";
import PageHeader from "@/components/PageHeader";
import { VERBS } from "@/lib/verbs";
import { pickVerbs } from "@/lib/either";

export const metadata = { title: "Either – 250 sentence tables – English Master 3D" };

export default function EitherPage() {
  const items = pickVerbs(VERBS, "either");
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={{ en: "Negative + either", si: "නිෂේධ + either" }}
        title={{ en: `Either · ${items.length} tables`, si: `Either · වගු ${items.length}` }}
        text={{
          en: `Use "either" at the end of a negative sentence to mean "also not". ${items.length} verbs × 7 pronouns × 4 tenses = ${items.length * 28} sentences, each with its Sinhala meaning.`,
          si: `"also not" (…ත් නැහැ) යන අර්ථයට නිෂේධ වාක්‍යයක අගට "either" යොදන්න. ක්‍රියා පද ${items.length} × සර්වනාම 7 × කාල 4 = වාක්‍ය ${items.length * 28}, සිංහල තේරුම සමඟ.`,
        }}
      />
      <div className="flex flex-wrap gap-2">
        <code className="chip">S + don&apos;t / doesn&apos;t + V1 + either</code>
        <code className="chip">S + didn&apos;t + V1 + either</code>
        <code className="chip">S + won&apos;t + V1 + either</code>
        <code className="chip">S + can&apos;t + V1 + either</code>
      </div>
      <EitherExplorer items={items} kind="either" />
    </div>
  );
}
