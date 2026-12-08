import { ImageResponse } from "next/og";

export function appIcon(size: number) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #7c5cff 0%, #22d3ee 100%)",
          borderRadius: size * 0.22,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: size * 0.62,
            height: size * 0.62,
            borderRadius: size * 0.14,
            background: "rgba(7,11,29,0.85)",
            boxShadow: `0 ${size * 0.04}px 0 rgba(0,0,0,0.35)`,
            color: "#fff",
            fontSize: size * 0.3,
            fontWeight: 800,
          }}
        >
          En
        </div>
      </div>
    ),
    { width: size, height: size },
  );
}
