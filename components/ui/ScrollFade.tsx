"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Horizontal scroller that shows the reader there is more to see. iPhones hide
 * scrollbars, so a wide table or diagram that scrolls sideways otherwise looks
 * cut off. When the content is wider than the box, a soft shadow sits on each
 * edge that has more content behind it, and a "Swipe for more" line appears
 * below until the reader reaches the end. On wide screens nothing overflows,
 * so neither shows.
 */
export default function ScrollFade({
  children,
  className = "",
  outerClassName = "",
}: {
  children: ReactNode;
  /** Classes for the visible box (border, radius); the edge shadows are
   *  clipped to it. */
  className?: string;
  /** Classes for the outer wrapper (margins). */
  outerClassName?: string;
}) {
  const scroller = useRef<HTMLDivElement | null>(null);
  const [edges, setEdges] = useState({ left: false, right: false, overflow: false });

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;

    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      const overflow = max > 2;
      const next = {
        overflow,
        left: overflow && el.scrollLeft > 2,
        right: overflow && el.scrollLeft < max - 2,
      };
      setEdges((prev) =>
        prev.left === next.left && prev.right === next.right && prev.overflow === next.overflow
          ? prev
          : next,
      );
    };

    update();
    el.addEventListener("scroll", update, { passive: true });
    // The content can change size after it renders (a diagram drawn by a
    // script, a web font loading), so watch the box and everything inside it.
    const resize = new ResizeObserver(update);
    resize.observe(el);
    const watchChildren = () => {
      for (const child of Array.from(el.children)) resize.observe(child);
    };
    watchChildren();
    const mutations = new MutationObserver(() => {
      watchChildren();
      update();
    });
    mutations.observe(el, { childList: true, subtree: true });

    return () => {
      el.removeEventListener("scroll", update);
      resize.disconnect();
      mutations.disconnect();
    };
  }, []);

  return (
    <div className={outerClassName}>
      <div className={`relative overflow-hidden ${className}`}>
        <div ref={scroller} className="overflow-x-auto overscroll-x-contain">
          {children}
        </div>
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-[color:color-mix(in_srgb,var(--ink-900)_14%,transparent)] to-transparent transition-opacity duration-200 ${edges.left ? "opacity-100" : "opacity-0"}`}
        />
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-[color:color-mix(in_srgb,var(--ink-900)_14%,transparent)] to-transparent transition-opacity duration-200 ${edges.right ? "opacity-100" : "opacity-0"}`}
        />
      </div>
      {edges.overflow && (
        <p
          aria-hidden="true"
          className={`mt-1.5 text-right text-xs text-[var(--ink-500)] transition-opacity duration-200 ${edges.right ? "opacity-100" : "opacity-0"}`}
        >
          Swipe for more →
        </p>
      )}
    </div>
  );
}
