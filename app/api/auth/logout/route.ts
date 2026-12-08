import { clearUser } from "@/lib/auth";
import { json } from "@/lib/api";

export async function POST() {
  await clearUser();
  return json({ ok: true });
}
