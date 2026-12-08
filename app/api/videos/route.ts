import { connection } from "next/server";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { body, dbError, json, parseTranscript, SEED_VIDEOS } from "@/lib/api";

const LEVELS = ["Beginner", "Elementary", "Intermediate", "Advanced", "Native"];

export async function GET() {
  await connection();
  try {
    const pool = await db();
    const count = await pool.query("SELECT count(*)::int AS n FROM videos");
    if (count.rows[0].n === 0) {
      for (const [i, url] of SEED_VIDEOS.entries()) {
        await pool.query("INSERT INTO videos (title, level, url) VALUES ($1, $2, $3)", [`Real Conversation Reel ${i + 1}`, "Beginner", url]);
      }
    }
    const r = await pool.query("SELECT id, title, level, url, transcript, created_at FROM videos ORDER BY id DESC");
    return json({ videos: r.rows });
  } catch (e) {
    // No database yet: still show the built-in real-conversation reels
    console.error(e);
    return json({
      offline: true,
      videos: SEED_VIDEOS.map((url, i) => ({ id: -(i + 1), title: `Real Conversation Reel ${i + 1}`, level: "Beginner", url, transcript: [] })),
    });
  }
}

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
