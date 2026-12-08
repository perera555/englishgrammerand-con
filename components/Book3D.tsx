import Link from "next/link";

export default function Book3D({ href, n, level, title, color }: { href: string; n: number | string; level: string; title: string; color: string }) {
  return (
    <Link href={href} className="scene flex justify-center py-4" aria-label={`Book ${n}: ${title}`}>
      <div className="book">
        <div className="spine" style={{ background: color }} />
        <div className="pages" />
        <div className="front" style={{ background: `linear-gradient(160deg, ${color}, #0b1030 130%)` }}>
          <div>
            <div className="text-xs font-semibold opacity-80">{level}</div>
            <div className="text-4xl font-extrabold drop-shadow">{typeof n === "number" ? `Book ${n}` : n}</div>
          </div>
          <div className="text-sm font-semibold leading-tight">{title}</div>
          <div className="text-[10px] opacity-70">English Master · 25 conversations</div>
        </div>
      </div>
    </Link>
  );
}
