import AccountView from "@/components/AccountView";
import { BOOKS } from "@/lib/books";

export const metadata = { title: "My account – English Master 3D" };

export default function AccountPage() {
  const books = BOOKS.map((b) => ({ n: b.n, title: b.title, color: b.color, ids: b.conversations.map((c) => c.id) }));
  return <AccountView books={books} />;
}
