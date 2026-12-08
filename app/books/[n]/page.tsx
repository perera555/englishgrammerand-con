import { notFound } from "next/navigation";
import BookReader from "@/components/BookReader";
import { BOOKS, getBook } from "@/lib/books";

export function generateStaticParams() {
  return BOOKS.map((b) => ({ n: String(b.n) }));
}

export async function generateMetadata({ params }: PageProps<"/books/[n]">) {
  const b = getBook(Number((await params).n));
  return { title: b ? `Book ${b.n}: ${b.title} – English Master 3D` : "Book" };
}

export default async function BookPage({ params }: PageProps<"/books/[n]">) {
  const book = getBook(Number((await params).n));
  if (!book) notFound();
  return <BookReader book={book} pdfHref={`/pdf/english-master-book-${book.n}.pdf`} printHref={`/books/${book.n}/print`} />;
}
