import { isAdmin } from "@/lib/auth";
import { json } from "@/lib/api";

export async function GET() {
  return json({ admin: await isAdmin() });
}
