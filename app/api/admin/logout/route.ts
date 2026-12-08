import { clearAdmin } from "@/lib/auth";
import { json } from "@/lib/api";

export async function POST() {
  await clearAdmin();
  return json({ ok: true });
}
