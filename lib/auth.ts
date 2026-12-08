import "server-only";
import { cookies } from "next/headers";
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const SECRET = process.env.SESSION_SECRET || "dev-only-secret-change-me-in-vercel-env";
export const ADMIN_PIN = process.env.ADMIN_PIN || "4582";
const USER_COOKIE = "eg_session";
const ADMIN_COOKIE = "eg_admin";
const WEEK = 60 * 60 * 24 * 7;

export function hashPassword(pw: string) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(pw, salt, 64).toString("hex")}`;
}

export function verifyPassword(pw: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const a = Buffer.from(hash, "hex");
  const b = scryptSync(pw, salt, 64);
  return a.length === b.length && timingSafeEqual(a, b);
}

function sign(payload: object) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = createHmac("sha256", SECRET).update(body).digest("base64url");
  return `${body}.${sig}`;
}

function unsign<T>(token: string | undefined): T | null {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = createHmac("sha256", SECRET).update(body).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(body, "base64url").toString()) as T & { exp: number };
    return data.exp > Date.now() ? data : null;
  } catch {
    return null;
  }
}

const cookieOpts = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: WEEK,
};

export type SessionUser = { id: number; name: string; email: string };

export async function setUserSession(u: SessionUser) {
  (await cookies()).set(USER_COOKIE, sign({ ...u, exp: Date.now() + WEEK * 1000 }), cookieOpts);
}
export async function getUser(): Promise<SessionUser | null> {
  return unsign<SessionUser>((await cookies()).get(USER_COOKIE)?.value);
}
export async function clearUser() {
  (await cookies()).delete(USER_COOKIE);
}

export async function setAdminSession() {
  (await cookies()).set(ADMIN_COOKIE, sign({ admin: true, exp: Date.now() + 60 * 60 * 8 * 1000 }), {
    ...cookieOpts,
    maxAge: 60 * 60 * 8,
  });
}
export async function isAdmin() {
  return !!unsign<{ admin: boolean }>((await cookies()).get(ADMIN_COOKIE)?.value)?.admin;
}
export async function clearAdmin() {
  (await cookies()).delete(ADMIN_COOKIE);
}

// Simple in-memory brute-force guard for the 4-digit PIN (per server instance).
const attempts = new Map<string, { n: number; until: number }>();
export function pinLocked(ip: string) {
  const a = attempts.get(ip);
  return !!a && a.until > Date.now();
}
export function recordPinFail(ip: string) {
  const a = attempts.get(ip) ?? { n: 0, until: 0 };
  a.n += 1;
  if (a.n >= 5) {
    a.until = Date.now() + 15 * 60 * 1000;
    a.n = 0;
  }
  attempts.set(ip, a);
}
export function checkPin(pin: string) {
  const a = Buffer.from(String(pin));
  const b = Buffer.from(ADMIN_PIN);
  return a.length === b.length && timingSafeEqual(a, b);
}
