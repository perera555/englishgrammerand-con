"use client";

import { useState } from "react";
import ShadowPractice, { type ShadowBook } from "./ShadowPractice";
import VideoShadow from "./VideoShadow";
import Tr from "./Tr";

export default function ShadowHub({ books }: { books: ShadowBook[] }) {
  const [tab, setTab] = useState<"books" | "videos">("books");
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button className={`chip ${tab === "books" ? "on" : ""}`} onClick={() => setTab("books")}>
          📚 <Tr en="Book conversations" si="පොත් සංවාද" />
        </button>
        <button className={`chip ${tab === "videos" ? "on" : ""}`} onClick={() => setTab("videos")}>
          🎬 <Tr en="Real videos" si="සැබෑ වීඩියෝ" />
        </button>
      </div>
      {tab === "books" ? <ShadowPractice books={books} /> : <VideoShadow />}
    </div>
  );
}
