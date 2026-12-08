"use client";

import { speak, stopSpeaking } from "@/lib/speech";

export default function SpeakButton({ text, small = true }: { text: string; small?: boolean }) {
  return (
    <button
      type="button"
      aria-label={`Listen: ${text}`}
      title="Listen"
      className={`btn3d ghost ${small ? "sm" : ""}`}
      style={{ padding: small ? ".25rem .5rem" : undefined }}
      onClick={() => {
        stopSpeaking();
        speak(text);
      }}
    >
      🔊
    </button>
  );
}
