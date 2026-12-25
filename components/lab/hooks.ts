"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

export type SiteTheme = "dark" | "light";

const readTheme = (): SiteTheme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

/** The site's current theme, kept in step with the theme toggle. Null until mounted. */
export function useSiteTheme(): SiteTheme | null {
  const [theme, setTheme] = useState<SiteTheme | null>(null);
  useEffect(() => {
    setTheme(readTheme());
    const observer = new MutationObserver(() => setTheme(readTheme()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);
  return theme;
}

/** Whether a media query matches. False until mounted, so server HTML never assumes motion. */
export function useMedia(query: string): boolean {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const list = window.matchMedia(query);
    const update = () => setMatches(list.matches);
    update();
    list.addEventListener("change", update);
    return () => list.removeEventListener("change", update);
  }, [query]);
  return matches;
}

/** True once the browser is idle after first paint, so effects never delay the page itself. */
export function useAfterIdle(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setReady(true), { timeout: 1200 });
      return () => w.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(() => setReady(true), 300);
    return () => window.clearTimeout(id);
  }, []);
  return ready;
}

/** Small screens get lighter effects: fewer particles and a 1x pixel ratio. */
export function useSmallScreen(): boolean {
  return useMedia("(max-width: 639px)");
}

/**
 * Loads a component's code only when `enabled` is true (the preview pages),
 * so the live pages never download it. Returns null until it has loaded.
 */
export function useLazyComponent<P>(
  enabled: boolean,
  load: () => Promise<{ default: import("react").ComponentType<P> }>,
): import("react").ComponentType<P> | null {
  const [Component, setComponent] = useState<import("react").ComponentType<P> | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    load().then((mod) => {
      if (alive) setComponent(() => mod.default);
    });
    return () => {
      alive = false;
    };
    // The loader is a fixed import() at each call site, so only `enabled` matters.
  }, [enabled]); // eslint-disable-line react-hooks/exhaustive-deps
  return Component;
}

/**
 * Whether the motion v2 preview is on (html[data-motion="v2"], set before
 * first paint by ?motion=v2). False on the server and during hydration, so
 * the first client render matches the static HTML; it turns true right after.
 */
const noSubscribe = () => () => {};
export function useMotionV2(): boolean {
  return useSyncExternalStore(
    noSubscribe,
    () => document.documentElement.dataset.motion === "v2",
    () => false,
  );
}

/** Live prefers-reduced-motion, updated if the visitor changes it. */
export function useReducedMotionPref(): boolean {
  return useMedia("(prefers-reduced-motion: reduce)");
}
