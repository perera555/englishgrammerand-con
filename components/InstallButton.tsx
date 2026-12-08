"use client";

import { useEffect, useState } from "react";
import Tr from "./Tr";

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

function platform() {
  if (typeof navigator === "undefined") return "other";
  const ua = navigator.userAgent;
  const iOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (iOS) return "ios";
  if (/Android/i.test(ua)) return "android";
  const safari = /Safari/.test(ua) && !/Chrome|Chromium|Edg|OPR/.test(ua);
  if (/Macintosh/.test(ua)) return safari ? "mac-safari" : "mac";
  if (/Windows/.test(ua)) return "windows";
  return "other";
}

export default function InstallButton({ big = false }: { big?: boolean }) {
  const [evt, setEvt] = useState<BIPEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [help, setHelp] = useState(false);
  const [os, setOs] = useState("other");

  useEffect(() => {
    setOs(platform());
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setInstalled(standalone);
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvt(e as BIPEvent);
    };
    const onInstalled = () => setInstalled(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed) return big ? <span className="chip on">✓ <Tr en="App installed" si="ඇප් එක ස්ථාපිතයි" /></span> : null;

  const click = async () => {
    if (evt) {
      await evt.prompt();
      const r = await evt.userChoice;
      if (r.outcome === "accepted") setInstalled(true);
      setEvt(null);
    } else setHelp(true);
  };

  const steps: Record<string, { name: string; steps: string[] }> = {
    ios: { name: "iPhone / iPad", steps: ["Open this site in Safari.", "Tap the Share button (□↑) at the bottom.", "Scroll and tap “Add to Home Screen”.", "Tap “Add”. The app icon appears on your home screen."] },
    android: { name: "Android phone", steps: ["Open this site in Chrome.", "Tap the ⋮ menu (top right).", "Tap “Install app” or “Add to Home screen”.", "Tap “Install”."] },
    windows: { name: "Windows", steps: ["Open this site in Microsoft Edge or Google Chrome.", "Click the install icon (⊕) in the address bar, or menu ⋯ → Apps → “Install this site as an app”.", "Click “Install”. It appears in your Start menu and taskbar."] },
    mac: { name: "Mac (Chrome / Edge)", steps: ["Click the install icon (⊕) at the right of the address bar.", "Or menu ⋮ → “Cast, save and share” → “Install page as app”.", "Click “Install”. It appears in Launchpad and the Dock."] },
    "mac-safari": { name: "Mac (Safari)", steps: ["In Safari, open the File menu.", "Choose “Add to Dock…”.", "Click “Add”. The app opens from your Dock like a normal Mac app."] },
    other: { name: "Your device", steps: ["Open this site in Chrome, Edge or Safari.", "Use the browser menu → “Install app” / “Add to Home Screen”."] },
  };
  const s = steps[os] ?? steps.other;

  return (
    <>
      <button className={`btn3d gold ${big ? "" : "sm"}`} onClick={click}>
        ⬇ <Tr en="Install App" si="ඇප් එක ස්ථාපනය" />
      </button>
      {help && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4" onClick={() => setHelp(false)}>
          <div className="card3d max-w-md w-full p-6" onClick={(e) => e.stopPropagation()} style={{ background: "var(--surface)" }}>
            <h3 className="text-xl font-bold mb-1">Install on {s.name}</h3>
            <p className="si text-sm mb-4" style={{ color: "var(--muted)" }}>ඔබගේ උපාංගයට ඇප් එක ස්ථාපනය කරන්න</p>
            <ol className="list-decimal pl-5 space-y-2">
              {s.steps.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ol>
            <details className="mt-4 text-sm" style={{ color: "var(--muted)" }}>
              <summary className="cursor-pointer">Other devices</summary>
              <ul className="mt-2 space-y-2">
                {Object.entries(steps)
                  .filter(([k]) => k !== os && k !== "other")
                  .map(([k, v]) => (
                    <li key={k}>
                      <b style={{ color: "var(--text)" }}>{v.name}:</b> {v.steps.join(" ")}
                    </li>
                  ))}
              </ul>
            </details>
            <button className="btn3d mt-5 w-full" onClick={() => setHelp(false)}>
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
