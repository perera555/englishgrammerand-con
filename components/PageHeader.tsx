import type { ReactNode } from "react";
import Tr from "./Tr";

type Bi = { en: ReactNode; si: ReactNode };

/** Consistent bilingual page heading used on every section page. */
export default function PageHeader({
  eyebrow,
  title,
  text,
  children,
}: {
  eyebrow?: Bi;
  title: Bi;
  text?: Bi;
  children?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end gap-4">
      <div className="space-y-2 max-w-3xl">
        {eyebrow && (
          <div className="eyebrow">
            <Tr en={eyebrow.en} si={eyebrow.si} />
          </div>
        )}
        <h1 className="title-3d text-3xl sm:text-5xl">
          <Tr en={title.en} si={title.si} />
        </h1>
        {text && (
          <p className="text-base sm:text-lg" style={{ color: "var(--muted)" }}>
            <Tr en={text.en} si={text.si} />
          </p>
        )}
      </div>
      {children && <div className="ml-auto flex flex-wrap gap-2 no-print">{children}</div>}
    </header>
  );
}
