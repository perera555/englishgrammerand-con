import { db } from "@/lib/db";
import { hashPassword, isAdmin } from "@/lib/auth";
import { body, dbError, json } from "@/lib/api";

export async function GET() {
  if (!(await isAdmin())) return json({ error: "Admin only" }, 403);
  try {
    const pool = await db();
    const users = await pool.query(
      `SELECT u.id, u.name, u.email, u.role, u.created_at, count(p.item)::int AS completed
       FROM users u LEFT JOIN progress p ON p.user_id = u.id
       GROUP BY u.id ORDER BY u.id DESC`,
    );
    const videos = await pool.query("SELECT count(*)::int AS n FROM videos");
    return json({ users: users.rows, stats: { users: users.rowCount, videos: videos.rows[0].n } });
  } catch (e) {
    return dbError(e);
  }
}

export async function POST(req: Request) {
  if (!(await isAdmin())) return json({ error: "Admin only" }, 403);
  const { name, email, password, role } = await body<{ name: string; email: string; password: string; role: string }>(req);
  const e = String(email ?? "").trim().toLowerCase();
  if (!name?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) || String(password ?? "").length < 6)
    return json({ error: "Name, valid email and a 6+ character password are required." }, 400);
  try {
    const r = await (await db()).query(
      "INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) ON CONFLICT (email) DO NOTHING RETURNING id",
      [name.trim(), e, hashPassword(String(password)), role === "admin" ? "admin" : "user"],
    );
    if (!r.rowCount) return json({ error: "Email already exists." }, 409);
    return json({ id: r.rows[0].id });
  } catch (err) {
    return dbError(err);
  }
}

export async function DELETE(req: Request) {
  if (!(await isAdmin())) return json({ error: "Admin only" }, 403);
  const id = Number(new URL(req.url).searchParams.get("id"));
  if (!id) return json({ error: "Missing id" }, 400);
  try {
    await (await db()).query("DELETE FROM users WHERE id = $1", [id]);
    return json({ ok: true });
  } catch (e) {
    return dbError(e);
  }
}
