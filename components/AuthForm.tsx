"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const r = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(form) });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) return setErr(d.error || "Something went wrong");
    router.push("/account");
    router.refresh();
  };

  return (
    <div className="scene max-w-md mx-auto mt-8">
      <form onSubmit={submit} className="card3d p-8 space-y-4" style={{ transform: "rotateX(4deg)" }}>
        <div className="text-center space-y-1">
          <div className="text-5xl">{mode === "login" ? "🔑" : "✨"}</div>
          <h1 className="title-3d text-3xl">{mode === "login" ? "Welcome back" : "Create account"}</h1>
          <p className="si text-sm" style={{ color: "var(--muted)" }}>{mode === "login" ? "ඔබගේ ගිණුමට පිවිසෙන්න" : "නව ගිණුමක් සාදන්න — ඔබේ ප්‍රගතිය සුරකින්න"}</p>
        </div>
        {mode === "register" && (
          <input className="input" placeholder="Full name · නම" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        )}
        <input className="input" type="email" placeholder="Email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <input
          className="input"
          type="password"
          placeholder="Password (6+ characters)"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
          minLength={6}
        />
        {err && <p className="text-sm" style={{ color: "#fca5a5" }}>{err}</p>}
        <button className="btn3d w-full" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}</button>
        <p className="text-center text-sm" style={{ color: "var(--muted)" }}>
          {mode === "login" ? (
            <>No account? <Link className="underline text-white" href="/register">Create one</Link></>
          ) : (
            <>Already have an account? <Link className="underline text-white" href="/login">Log in</Link></>
          )}
        </p>
        <p className="text-center text-xs"><Link href="/admin" style={{ color: "var(--muted)" }}>🔐 Admin login</Link></p>
      </form>
    </div>
  );
}
