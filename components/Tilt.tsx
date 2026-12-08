"use client";

import { useRef, type ReactNode, type CSSProperties } from "react";

/** Card that tilts in 3D following the pointer. */
export default function Tilt({ children, className = "", style, max = 12 }: { children: ReactNode; className?: string; style?: CSSProperties; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div className="scene h-full">
      <div
        ref={ref}
        className={`card3d h-full ${className}`}
        style={style}
        onPointerMove={(e) => {
          const r = ref.current!.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5;
          const y = (e.clientY - r.top) / r.height - 0.5;
          ref.current!.style.transform = `rotateY(${x * max}deg) rotateX(${-y * max}deg) translateZ(10px)`;
        }}
        onPointerLeave={() => {
          ref.current!.style.transform = "";
        }}
      >
        {children}
      </div>
    </div>
  );
}
