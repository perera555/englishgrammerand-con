import { notFound } from "next/navigation";
import PrintBook from "@/components/PrintBook";
import { BOOKS, getBook } from "@/lib/books";

export function generateStaticParams() {
  return BOOKS.map((b) => ({ n: String(b.n) }));
}

export default async function PrintPage({ params }: PageProps<"/books/[n]/print">) {
  const book = getBook(Number((await params).n));
  if (!book) notFound();
  return <PrintBook book={book} />;
}
