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
  const [updated, setUpdated] = useState(false);

  useEffect(() => {
    if (!("serviceWorker" in navigator) || process.env.NODE_ENV !== "production") return;
    // an app that was already installed gets a new version: offer a refresh
    const hadController = !!navigator.serviceWorker.controller;
    const onChange = () => hadController && setUpdated(true);
    navigator.serviceWorker.addEventListener("controllerchange", onChange);
    navigator.serviceWorker
      .register("/sw.js")
      .then((reg) => reg.update())
      .catch(() => {});
    const onMsg = (e: MessageEvent) => {
      if (e.data?.type === "offline-ready") {
        setReady(true);
        setTimeout(() => setReady(false), 5000);
      }
    };
    navigator.serviceWorker.addEventListener("message", onMsg);
    return () => {
      navigator.serviceWorker.removeEventListener("message", onMsg);
      navigator.serviceWorker.removeEventListener("controllerchange", onChange);
    };
  }, []);

  if (updated)
    return (
      <div role="status" className="no-print fixed bottom-4 left-1/2 -translate-x-1/2 z-50 card3d px-4 py-3 flex items-center gap-3" style={{ boxShadow: "var(--shadow)" }}>
        ✨ <Tr en="A new version is ready" si="නව සංස්කරණයක් සූදානම්" />
        <button className="btn3d sm" onClick={() => location.reload()}>
          <Tr en="Refresh" si="යාවත්කාලීන කරන්න" />
        </button>
      </div>
    );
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
