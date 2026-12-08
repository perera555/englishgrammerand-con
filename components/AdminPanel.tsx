"use client";

import { useCallback, useEffect, useState } from "react";
import type { PlayerLine } from "./ConversationPlayer";

type User = { id: number; name: string; email: string; role: string; created_at: string; completed: number };
type Video = { id: number; title: string; level: string; url: string; transcript: PlayerLine[] };

function toText(lines: PlayerLine[]) {
  return lines
    .map((l) => {
      const t = l.start !== undefined && l.start !== null ? `${Math.floor(l.start / 60)}:${String(Math.round(l.start % 60)).padStart(2, "0")} | ` : "";
      const g = Object.entries(l.gloss ?? {}).map(([k, v]) => `${k}=${v}`).join("; ");
      return `${t}${l.speaker} | ${l.en} | ${l.si}${g ? ` | ${g}` : ""}`;
    })
    .join("\n");
}

function PinPad({ onOk }: { onOk: () => void }) {
  const [pin, setPin] = useState("");
  const [err, setErr] = useState("");
  const submit = async (p: string) => {
    const r = await fetch("/api/admin/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ pin: p }) });
    const d = await r.json().catch(() => ({}));
    if (r.ok) onOk();
    else {
      setErr(d.error || "Wrong PIN");
      setPin("");
    }
  };
  const press = (k: string) => {
    setErr("");
    if (k === "⌫") return setPin((p) => p.slice(0, -1));
    if (k === "C") return setPin("");
    const p = (pin + k).slice(0, 4);
    setPin(p);
    if (p.length === 4) submit(p);
  };
  return (
    <div className="scene max-w-xs mx-auto mt-10">
      <div className="card3d p-6 text-center space-y-5" style={{ transform: "rotateX(6deg)" }}>
        <div className="text-5xl">🔐</div>
        <h1 className="title-3d text-2xl">Admin PIN</h1>
        <div className="flex justify-center gap-3">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="w-4 h-4 rounded-full" style={{ background: i < pin.length ? "#a78bfa" : "rgba(255,255,255,.15)", boxShadow: "0 3px 0 rgba(0,0,0,.4)" }} />
          ))}
        </div>
        {err && <p className="text-sm" style={{ color: "#fca5a5" }}>{err}</p>}
        <div className="grid grid-cols-3 gap-3">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⌫"].map((k) => (
            <button key={k} className="btn3d ghost text-xl" style={{ height: 56 }} onClick={() => press(k)}>{k}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

const empty = { id: 0, title: "", level: "Beginner", url: "", transcript: "" };

export default function AdminPanel() {
  const [admin, setAdmin] = useState<boolean | null>(null);
  const [tab, setTab] = useState<"users" | "videos">("users");
  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState({ users: 0, videos: 0 });
  const [videos, setVideos] = useState<Video[]>([]);
  const [msg, setMsg] = useState("");
  const [nu, setNu] = useState({ name: "", email: "", password: "", role: "user" });
  const [vf, setVf] = useState(empty);

  const load = useCallback(async () => {
    const u = await fetch("/api/admin/users");
    const ud = await u.json().catch(() => ({}));
    if (u.ok) {
      setUsers(ud.users);
      setStats(ud.stats);
    } else setMsg(ud.error || "");
    const v = await fetch("/api/videos");
    const vd = await v.json().catch(() => ({}));
    if (v.ok) setVideos(vd.videos);
  }, []);

  useEffect(() => {
    fetch("/api/admin/me")
      .then((r) => r.json())
      .then((d) => setAdmin(!!d.admin));
  }, []);
  useEffect(() => {
    if (admin) load();
  }, [admin, load]);

  if (admin === null) return <div className="card3d p-6 animate-pulse">Loading…</div>;
  if (!admin) return <PinPad onOk={() => setAdmin(true)} />;

  const send = async (url: string, method: string, data?: object) => {
    setMsg("");
    const r = await fetch(url, { method, headers: { "content-type": "application/json" }, body: data ? JSON.stringify(data) : undefined });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) setMsg(d.error || "Failed");
    else setMsg("✓ Saved");
    await load();
    return r.ok;
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center gap-3">
        <h1 className="title-3d text-4xl">Admin Panel</h1>
        <div className="ml-auto flex gap-2">
          <button className={`chip ${tab === "users" ? "on" : ""}`} onClick={() => setTab("users")}>👥 Users</button>
          <button className={`chip ${tab === "videos" ? "on" : ""}`} onClick={() => setTab("videos")}>🎬 Videos</button>
          <button className="btn3d red sm" onClick={async () => { await fetch("/api/admin/logout", { method: "POST" }); setAdmin(false); }}>Lock</button>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-4">
        <div className="card3d p-5"><div className="text-3xl font-extrabold">{stats.users}</div><div style={{ color: "var(--muted)" }}>Registered users</div></div>
        <div className="card3d p-5"><div className="text-3xl font-extrabold">{stats.videos}</div><div style={{ color: "var(--muted)" }}>Videos</div></div>
      </div>
      {msg && <div className="card3d p-3 text-sm">{msg}</div>}

      {tab === "users" && (
        <>
          <form
            className="card3d p-5 grid sm:grid-cols-5 gap-3 items-end"
            onSubmit={async (e) => {
              e.preventDefault();
              if (await send("/api/admin/users", "POST", nu)) setNu({ name: "", email: "", password: "", role: "user" });
            }}
          >
            <div className="sm:col-span-5 font-bold">Add user</div>
            <input className="input" placeholder="Name" value={nu.name} onChange={(e) => setNu({ ...nu, name: e.target.value })} />
            <input className="input" placeholder="Email" type="email" value={nu.email} onChange={(e) => setNu({ ...nu, email: e.target.value })} />
            <input className="input" placeholder="Password" type="password" value={nu.password} onChange={(e) => setNu({ ...nu, password: e.target.value })} />
            <select className="input" value={nu.role} onChange={(e) => setNu({ ...nu, role: e.target.value })}>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
            <button className="btn3d">+ Add</button>
          </form>
          <div className="card3d p-4 scroll-x">
            <table className="pt min-w-[640px]">
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Completed</th><th>Joined</th><th></th></tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.role}</td>
                    <td>{u.completed}</td>
                    <td>{new Date(u.created_at).toLocaleDateString()}</td>
                    <td>
                      <button className="btn3d red sm" onClick={() => confirm(`Delete ${u.email}?`) && send(`/api/admin/users?id=${u.id}`, "DELETE")}>Delete</button>
                    </td>
                  </tr>
                ))}
                {!users.length && <tr><td colSpan={6}>No users yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "videos" && (
        <>
          <form
            className="card3d p-5 space-y-3"
            onSubmit={async (e) => {
              e.preventDefault();
              const ok = await send("/api/videos", vf.id ? "PUT" : "POST", vf);
              if (ok) setVf(empty);
            }}
          >
            <div className="font-bold">{vf.id ? "Edit video" : "Add real conversation video"}</div>
            <div className="grid sm:grid-cols-3 gap-3">
              <input className="input" placeholder="Title" value={vf.title} onChange={(e) => setVf({ ...vf, title: e.target.value })} />
              <select className="input" value={vf.level} onChange={(e) => setVf({ ...vf, level: e.target.value })}>
                {["Beginner", "Elementary", "Intermediate", "Advanced", "Native"].map((l) => <option key={l}>{l}</option>)}
              </select>
              <input className="input" placeholder="Facebook reel / YouTube / MP4 URL" value={vf.url} onChange={(e) => setVf({ ...vf, url: e.target.value })} />
            </div>
            <textarea
              className="input font-mono text-sm"
              rows={8}
              placeholder={"Transcript, one line each:\n0:01 | Tom | Excuse me, sorry to bother you. | සමාවෙන්න, කරදර කළාට. | bother=කරදර කරනවා\n0:04 | Tom | Could you grab a photo of me? | මගේ ඡායාරූපයක් ගන්න පුළුවන්ද? | grab=ගන්නවා\n0:08 | Man | Sure thing. | අනිවාර්යයෙන්. | Sure thing=අනිවාර්යයෙන්"}
              value={vf.transcript}
              onChange={(e) => setVf({ ...vf, transcript: e.target.value })}
            />
            <p className="text-xs" style={{ color: "var(--muted)" }}>
              Format: <code>time | speaker | English | Sinhala | word=meaning; word=meaning</code>. Times make the transcript follow YouTube/MP4 videos. Facebook videos show the transcript with voice playback.
            </p>
            <div className="flex gap-2">
              <button className="btn3d">{vf.id ? "Save changes" : "+ Add video"}</button>
              {vf.id ? <button type="button" className="btn3d ghost" onClick={() => setVf(empty)}>Cancel</button> : null}
            </div>
          </form>
          <div className="grid sm:grid-cols-2 gap-3">
            {videos.map((v) => (
              <div key={v.id} className="card3d p-4 space-y-2">
                <div className="font-bold">{v.title} <span className="chip ml-1">{v.level}</span></div>
                <a href={v.url} target="_blank" rel="noreferrer" className="text-xs break-all underline" style={{ color: "var(--muted)" }}>{v.url}</a>
                <div className="text-xs">{v.transcript?.length ?? 0} transcript lines</div>
                <div className="flex gap-2">
                  <button className="btn3d sm cyan" onClick={() => { setVf({ id: v.id, title: v.title, level: v.level, url: v.url, transcript: toText(v.transcript ?? []) }); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button>
                  <button className="btn3d sm red" onClick={() => confirm(`Delete "${v.title}"?`) && send(`/api/videos?id=${v.id}`, "DELETE")}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
