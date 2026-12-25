"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useAfterIdle, useMedia, useMotionV2, useSiteTheme } from "./hooks";

export type CursorKind = "glow" | "target" | "none";
export const CURSOR_KEY = "lab-cursor";
export const CURSOR_EVENT = "lab-cursor-change";

const GlowCursor = dynamic(() => import("@/components/rb/GlowCursor"), { ssr: false });
const TargetCursor = dynamic(() => import("@/components/rb/TargetCursor"), { ssr: false });

export function readCursor(): CursorKind {
  try {
    const saved = window.localStorage.getItem(CURSOR_KEY);
    if (saved === "glow" || saved === "target" || saved === "none") return saved;
  } catch {
    /* Storage blocked: use the default. */
  }
  return "glow";
}

export function saveCursor(kind: CursorKind) {
  try {
    window.localStorage.setItem(CURSOR_KEY, kind);
  } catch {
    /* Storage blocked: the choice lasts for this page only. */
  }
  window.dispatchEvent(new CustomEvent(CURSOR_EVENT, { detail: kind }));
}

/**
 * The cursor effect for the preview pages. Only on a mouse or trackpad, never
 * on touch screens, and never when reduced motion is turned on. It never
 * takes clicks, and the normal pointer stays visible.
 */
export default function LabCursor() {
  const [kind, setKind] = useState<CursorKind>("none");
  const theme = useSiteTheme();
  const ready = useAfterIdle();
  const finePointer = useMedia("(hover: hover) and (pointer: fine)");
  const reduce = useMedia("(prefers-reduced-motion: reduce)");
  const v2 = useMotionV2();

  useEffect(() => {
    setKind(readCursor());
    const onChange = (event: Event) => setKind((event as CustomEvent<CursorKind>).detail);
    window.addEventListener(CURSOR_EVENT, onChange);
    return () => window.removeEventListener(CURSOR_EVENT, onChange);
  }, []);

  if (!ready || !theme || !finePointer || reduce || kind === "none") return null;

  if (kind === "target") {
    return (
      <TargetCursor
        targetSelector="a, button"
        cursorColor={theme === "light" ? "#1d1d1f" : "#ffffff"}
        hideDefaultCursor={false}
        size={26}
        cornerSize={8}
        thickness={2}
        showLabel={false}
        clickEffect={false}
        spinDuration={4}
      />
    );
  }

  return (
    <div aria-hidden="true" className="motion-canvas pointer-events-none fixed inset-0 z-[70]">
      <GlowCursor
        key={`${theme}-${v2 ? "v2" : "v1"}`}
        // Shared motion (Dec 25): drawn at 1x, which looks the same for a soft
        // glow and costs far less on laptops with built-in graphics.
        maxDevicePixelRatio={v2 ? 1 : 2}
        theme={theme}
        color={theme === "light" ? "#0066cc" : "#2997ff"}
        intensity={theme === "light" ? 0.45 : 0.6}
        trailWidth={2}
        linger={0.8}
        glow={0.6}
        hotspot={0.4}
        clickBurst={false}
        quality="medium"
      />
    </div>
  );
}
