"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Tr from "./Tr";
import { useT } from "@/lib/prefs";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const t = useT();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const login = mode === "login";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const r = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(form) });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) return setErr(d.error || t("Something went wrong", "යමක් වැරදී ඇත"));
    router.push("/account");
    router.refresh();
  };

  return (
    <div className="max-w-md mx-auto mt-8">
      <form onSubmit={submit} className="card3d p-8 space-y-4">
        <div className="text-center space-y-1">
          <div className="text-5xl" aria-hidden>{login ? "🔑" : "✨"}</div>
          <h1 className="title-3d text-3xl">
            {login ? <Tr en="Welcome back" si="නැවත සාදරයෙන් පිළිගනිමු" /> : <Tr en="Create account" si="ගිණුමක් සාදන්න" />}
          </h1>
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            {login ? (
              <Tr en="Log in to your account" si="ඔබගේ ගිණුමට පිවිසෙන්න" />
            ) : (
              <Tr en="Save your progress across devices" si="නව ගිණුමක් සාදන්න — ඔබේ ප්‍රගතිය සුරකින්න" />
            )}
          </p>
        </div>
        {!login && (
          <input className="input" placeholder={t("Full name", "සම්පූර්ණ නම")} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        )}
        <input className="input" type="email" placeholder={t("Email", "විද්‍යුත් තැපෑල")} autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <input
          className="input"
          type="password"
          placeholder={t("Password (6+ characters)", "මුරපදය (අකුරු 6+)")}
          autoComplete={login ? "current-password" : "new-password"}
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
          minLength={6}
        />
        {err && <p className="text-sm" style={{ color: "var(--danger)" }}>{err}</p>}
        <button className="btn3d w-full" disabled={busy}>
          {busy ? <Tr en="Please wait…" si="රැඳී සිටින්න…" /> : login ? <Tr en="Log in" si="පිවිසෙන්න" /> : <Tr en="Create account" si="ගිණුම සාදන්න" />}
        </button>
        <p className="text-center text-sm" style={{ color: "var(--muted)" }}>
          {login ? (
            <>
              <Tr en="No account?" si="ගිණුමක් නැද්ද?" />{" "}
              <Link className="underline font-semibold" style={{ color: "var(--primary)" }} href="/register"><Tr en="Create one" si="එකක් සාදන්න" /></Link>
            </>
          ) : (
            <>
              <Tr en="Already have an account?" si="දැනටමත් ගිණුමක් තිබේද?" />{" "}
              <Link className="underline font-semibold" style={{ color: "var(--primary)" }} href="/login"><Tr en="Log in" si="පිවිසෙන්න" /></Link>
            </>
          )}
        </p>
        <p className="text-center text-xs">
          <Link href="/admin" style={{ color: "var(--muted)" }}>🔐 <Tr en="Admin login" si="පරිපාලක පිවිසුම" /></Link>
        </p>
      </form>
    </div>
  );
}
