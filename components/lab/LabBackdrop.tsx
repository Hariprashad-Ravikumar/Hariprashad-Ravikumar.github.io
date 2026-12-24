"use client";

import dynamic from "next/dynamic";
import { useLabFlags } from "./LabFlags";
import type { BgKind } from "./HeroBackground";

const HeroBackground = dynamic(() => import("./HeroBackground"), { ssr: false });

/**
 * A React Bits background behind a page's top section, on the preview pages
 * only. Live pages render nothing here. The parent needs `relative isolate`.
 */
export default function LabBackdrop({ kind, className = "" }: { kind: BgKind; className?: string }) {
  const { rb } = useLabFlags();
  if (!rb) return null;
  return <HeroBackground kind={kind} className={className} />;
}
