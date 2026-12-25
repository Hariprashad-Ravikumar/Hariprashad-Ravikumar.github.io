"use client";

import dynamic from "next/dynamic";
import { useLabFlags } from "./LabFlags";
import { useMotionV2 } from "./hooks";
import type { BgKind } from "./HeroBackground";

const HeroBackground = dynamic(() => import("./HeroBackground"), { ssr: false });

/**
 * A React Bits background behind a page's top section, on the preview pages
 * only. Live pages render nothing here. The parent needs `relative isolate`.
 */
export default function LabBackdrop({ kind, className = "" }: { kind: BgKind; className?: string }) {
  const { rb } = useLabFlags();
  const v2 = useMotionV2();
  // Shared motion (Dec 25): inner pages have no moving background, so every page
  // below Home shares one look. Home keeps its Threads.
  if (!rb || v2) return null;
  return <HeroBackground kind={kind} className={className} />;
}
