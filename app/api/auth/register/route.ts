import { db } from "@/lib/db";
import { hashPassword, setUserSession } from "@/lib/auth";
import { body, dbError, json } from "@/lib/api";

export async function POST(req: Request) {
  const { name, email, password } = await body<{ name: string; email: string; password: string }>(req);
  const n = String(name ?? "").trim();
  const e = String(email ?? "").trim().toLowerCase();
  const p = String(password ?? "");
  if (n.length < 2) return json({ error: "Please enter your name." }, 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return json({ error: "Please enter a valid email." }, 400);
  if (p.length < 6) return json({ error: "Password must be at least 6 characters." }, 400);
  try {
    const pool = await db();
    const exists = await pool.query("SELECT 1 FROM users WHERE email = $1", [e]);
    if (exists.rowCount) return json({ error: "An account with this email already exists." }, 409);
    const r = await pool.query("INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id", [n, e, hashPassword(p)]);
    const user = { id: r.rows[0].id as number, name: n, email: e };
    await setUserSession(user);
    return json({ user });
  } catch (err) {
    return dbError(err);
  }
}
