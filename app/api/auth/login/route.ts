import { db } from "@/lib/db";
import { setUserSession, verifyPassword } from "@/lib/auth";
import { body, dbError, json } from "@/lib/api";

export async function POST(req: Request) {
  const { email, password } = await body<{ email: string; password: string }>(req);
  const e = String(email ?? "").trim().toLowerCase();
  try {
    const pool = await db();
    const r = await pool.query("SELECT id, name, email, password_hash FROM users WHERE email = $1", [e]);
    const u = r.rows[0];
    if (!u || !verifyPassword(String(password ?? ""), u.password_hash)) return json({ error: "Wrong email or password." }, 401);
    const user = { id: u.id as number, name: u.name as string, email: u.email as string };
    await setUserSession(user);
    return json({ user });
  } catch (err) {
    return dbError(err);
  }
}
