import { checkPin, pinLocked, recordPinFail, setAdminSession } from "@/lib/auth";
import { body, json } from "@/lib/api";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (pinLocked(ip)) return json({ error: "Too many attempts. Try again in 15 minutes." }, 429);
  const { pin } = await body<{ pin: string }>(req);
  if (!checkPin(String(pin ?? ""))) {
    recordPinFail(ip);
    return json({ error: "Wrong PIN." }, 401);
  }
  await setAdminSession();
  return json({ ok: true });
}
