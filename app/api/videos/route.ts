import { connection } from "next/server";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { body, dbError, fixVideoUrl, isFacebookShareLink, json, parseTranscript, SEED_VIDEOS } from "@/lib/api";

const LEVELS = ["Beginner", "Elementary", "Intermediate", "Advanced", "Native"];

export async function GET() {
  await connection();
  try {
    const pool = await db();
    // add any built-in video the database doesn't have yet (old share links count as the reel they open)
    const have = new Set((await pool.query("SELECT url FROM videos")).rows.map((r: { url: string }) => fixVideoUrl(r.url)));
    for (const v of [...SEED_VIDEOS].reverse()) {
      if (!have.has(v.url)) await pool.query("INSERT INTO videos (title, level, url) VALUES ($1, $2, $3)", [v.title, v.level, v.url]);
    }
    const r = await pool.query("SELECT id, title, level, url, transcript, created_at FROM videos ORDER BY id DESC");
    return json({ videos: withDetails(r.rows) });
  } catch (e) {
    // No database yet: still show the built-in real-conversation reels
    console.error(e);
    return json({
      offline: true,
      videos: SEED_VIDEOS.map((v, i) => ({ id: -(i + 1), ...v, transcript: [] })),
    });
  }
}

type Row = { id: number; title: string; level: string; url: string; transcript: unknown };

/** Repair old share links, add Sinhala title + creator for built-in reels, drop duplicates. */
function withDetails(rows: Row[]) {
  const seen = new Set<string>();
  return rows.flatMap((row) => {
    const url = fixVideoUrl(row.url);
    if (seen.has(url)) return [];
    seen.add(url);
    const seed = SEED_VIDEOS.find((s) => s.url === url);
    const generic = /^Real Conversation Reel \d+$/.test(row.title);
    return [{ ...row, url, title: seed && generic ? seed.title : row.title, si: seed?.si ?? "", creator: seed?.creator ?? "", shadow: seed?.shadow ?? /shadow/i.test(row.title), wide: seed?.wide ?? false }];
  });
}

const SHARE_ERROR =
  "Facebook share links (facebook.com/share/… or fb.watch/…) can't be embedded. Open the reel on Facebook and copy the link from the address bar — it looks like facebook.com/reel/1234567890.";

function validUrl(u: string) {
  try {
    const x = new URL(u);
    return x.protocol === "https:" || x.protocol === "http:";
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  if (!(await isAdmin())) return json({ error: "Admin only" }, 403);
  const { title, level, url, transcript } = await body<{ title: string; level: string; url: string; transcript: string }>(req);
  if (!title?.trim() || !url || !validUrl(url)) return json({ error: "Title and a valid video URL are required." }, 400);
  if (isFacebookShareLink(url)) return json({ error: SHARE_ERROR }, 400);
  try {
    const r = await (await db()).query(
      "INSERT INTO videos (title, level, url, transcript) VALUES ($1, $2, $3, $4) RETURNING id",
      [title.trim(), LEVELS.includes(level ?? "") ? level : "Beginner", url.trim(), JSON.stringify(parseTranscript(transcript ?? ""))],
    );
    return json({ id: r.rows[0].id });
  } catch (e) {
    return dbError(e);
  }
}

export async function PUT(req: Request) {
  if (!(await isAdmin())) return json({ error: "Admin only" }, 403);
  const { id, title, level, url, transcript } = await body<{ id: number; title: string; level: string; url: string; transcript: string }>(req);
  if (!id || !title?.trim() || !url || !validUrl(url)) return json({ error: "Missing fields" }, 400);
  if (isFacebookShareLink(url)) return json({ error: SHARE_ERROR }, 400);
  try {
    await (await db()).query("UPDATE videos SET title=$2, level=$3, url=$4, transcript=$5 WHERE id=$1", [
      id,
      title.trim(),
      LEVELS.includes(level ?? "") ? level : "Beginner",
      url.trim(),
      JSON.stringify(parseTranscript(transcript ?? "")),
    ]);
    return json({ ok: true });
  } catch (e) {
    return dbError(e);
  }
}

export async function DELETE(req: Request) {
  if (!(await isAdmin())) return json({ error: "Admin only" }, 403);
  const id = Number(new URL(req.url).searchParams.get("id"));
  if (!id) return json({ error: "Missing id" }, 400);
  try {
    await (await db()).query("DELETE FROM videos WHERE id = $1", [id]);
    return json({ ok: true });
  } catch (e) {
    return dbError(e);
  }
}
