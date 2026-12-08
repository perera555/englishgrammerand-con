import { notFound } from "next/navigation";
import PatternPrint, { type PrintKind } from "@/components/PatternPrint";
import { TENSES } from "@/lib/verbs/engine";

const KINDS: PrintKind[] = ["verbs", "idioms", "phrases"];

export function generateStaticParams() {
  return [{ kind: "be", tense: "present" }, ...KINDS.flatMap((kind) => TENSES.map((t) => ({ kind, tense: t.id })))];
}

export const metadata = { title: "Print – English Master 3D" };

export default async function PrintPatternsPage({ params }: PageProps<"/grammar/print/[kind]/[tense]">) {
  const { kind, tense } = await params;
  const ok = kind === "be" ? tense === "present" : KINDS.includes(kind as PrintKind) && TENSES.some((t) => t.id === tense);
  if (!ok) notFound();
  return <PatternPrint kind={kind as PrintKind} tense={tense} />;
}
