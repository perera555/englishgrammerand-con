"use client";

export default function PrintButton() {
  return (
    <button className="btn3d gold" onClick={() => window.print()}>
      🖨 Print / Save as PDF
    </button>
  );
}
