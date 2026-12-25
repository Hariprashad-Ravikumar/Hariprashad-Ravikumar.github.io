"use client";

import { useMotionV2 } from "./hooks";

/**
 * A small label in the corner while the motion v2 preview is on, so it's
 * clear which look is showing, with a way to turn it off. Visitors without
 * the preview never see it.
 */
export default function MotionPreviewBadge() {
  const on = useMotionV2();
  if (!on) return null;
  return (
    <div className="fixed bottom-[max(12px,env(safe-area-inset-bottom))] left-3 z-[80] flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface-0)] px-3 py-1.5 text-xs text-[var(--ink-700)] shadow-[var(--shadow-sm)]">
      <span>Motion preview</span>
      <a href="?motion=off" className="font-semibold text-[var(--brand-500)] hover:underline">
        Turn off
      </a>
    </div>
  );
}
