"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Tr from "./Tr";

const subscribe = (cb: () => void) => {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
};

/** Registers the offline service worker and shows offline / "ready for offline" notices */
export default function PwaRegister() {
  const online = useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!("serviceWorker" in navigator) || process.env.NODE_ENV !== "production") return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
    const onMsg = (e: MessageEvent) => {
      if (e.data?.type === "offline-ready") {
        setReady(true);
        setTimeout(() => setReady(false), 5000);
      }
    };
    navigator.serviceWorker.addEventListener("message", onMsg);
    return () => navigator.serviceWorker.removeEventListener("message", onMsg);
  }, []);

  if (!online)
    return (
      <div role="status" className="no-print fixed bottom-4 left-1/2 -translate-x-1/2 z-50 chip" style={{ background: "var(--gold-soft)", color: "var(--text)", boxShadow: "var(--shadow)" }}>
        📴 <Tr en="Offline: showing saved pages" si="නොබැඳි: සුරැකි පිටු පෙන්වයි" />
      </div>
    );
  if (ready)
    return (
      <div role="status" className="no-print fixed bottom-4 left-1/2 -translate-x-1/2 z-50 chip" style={{ background: "var(--ok-soft)", color: "var(--text)", boxShadow: "var(--shadow)" }}>
        ✓ <Tr en="Ready to use offline" si="අන්තර්ජාලය නොමැතිව භාවිත කළ හැක" />
      </div>
    );
  return null;
}
