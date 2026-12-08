import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { body, dbError, json } from "@/lib/api";

export async function GET() {
  const user = await getUser();
  if (!user) return json({ error: "Not logged in" }, 401);
  try {
    const r = await (await db()).query("SELECT item FROM progress WHERE user_id = $1", [user.id]);
    return json({ items: r.rows.map((x) => x.item) });
  } catch (e) {
    return dbError(e);
  }
}

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return json({ error: "Not logged in" }, 401);
  const { item } = await body<{ item: string }>(req);
  if (!item || !/^[\w-]{1,40}$/.test(item)) return json({ error: "Bad item" }, 400);
  try {
    await (await db()).query("INSERT INTO progress (user_id, item) VALUES ($1, $2) ON CONFLICT DO NOTHING", [user.id, item]);
    return json({ ok: true });
  } catch (e) {
    return dbError(e);
  }
}
