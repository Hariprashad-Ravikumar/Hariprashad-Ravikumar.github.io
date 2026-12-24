"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { readCursor, saveCursor, type CursorKind } from "./LabCursor";

const PAGES = [
  { href: "/lab/", label: "Parts" },
  { href: "/", label: "Home" },
  { href: "/projects/", label: "Projects" },
  { href: "/research/", label: "Research" },
];

const CURSORS: { kind: CursorKind; label: string }[] = [
  { kind: "glow", label: "Glow" },
  { kind: "target", label: "Target" },
  { kind: "none", label: "Off" },
];

/** The strip at the top of every preview page: what this is, the pages, and the cursor choice. */
export default function LabBanner() {
  const pathname = usePathname();
  const [cursor, setCursor] = useState<CursorKind>("glow");
  const [noWebGL, setNoWebGL] = useState(false);
  useEffect(() => {
    setCursor(readCursor());
    // The backgrounds and the glow cursor need WebGL; say so when it's off.
    try {
      const canvas = document.createElement("canvas");
      setNoWebGL(!(canvas.getContext("webgl2") || canvas.getContext("webgl")));
    } catch {
      setNoWebGL(true);
    }
  }, []);

  const pick = (kind: CursorKind) => {
    setCursor(kind);
    saveCursor(kind);
  };

  return (
    <div className="mx-auto mt-4 w-full max-w-[1080px] px-5 sm:px-6">
      <div className="material-surface flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[var(--r-md)] px-4 py-3 text-sm">
        <span className="font-semibold text-[var(--ink-900)]">Parts</span>
        <span className="text-[var(--ink-500)]">Hidden from search. The cursor you pick here also applies to the site in this browser.</span>
        <nav aria-label="Pages" className="flex flex-wrap gap-1">
          {PAGES.map((page) => {
            const active = pathname === page.href || pathname === page.href.slice(0, -1);
            return (
              <Link
                key={page.href}
                href={page.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-3 py-1 font-medium transition-colors ${
                  active ? "bg-[var(--cta-bg)] text-[var(--cta-fg)]" : "text-[var(--ink-700)] hover:bg-[var(--surface-50)]"
                }`}
              >
                {page.label}
              </Link>
            );
          })}
        </nav>
        <div role="radiogroup" aria-label="Cursor effect" className="flex items-center gap-1 sm:ml-auto">
          <span className="mr-1 text-[var(--ink-500)]">Cursor</span>
          {CURSORS.map((c) => (
            <button
              key={c.kind}
              type="button"
              role="radio"
              aria-checked={cursor === c.kind}
              onClick={() => pick(c.kind)}
              className={`rounded-full px-3 py-1 font-medium transition-colors ${
                cursor === c.kind ? "bg-[var(--cta-bg)] text-[var(--cta-fg)]" : "text-[var(--ink-700)] hover:bg-[var(--surface-50)]"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
        {noWebGL && (
          <p role="status" className="w-full text-[var(--ink-700)]">
            This browser has 3D graphics (WebGL) turned off, so the moving backgrounds and the glow cursor can&rsquo;t show here.
          </p>
        )}
      </div>
    </div>
  );
}
