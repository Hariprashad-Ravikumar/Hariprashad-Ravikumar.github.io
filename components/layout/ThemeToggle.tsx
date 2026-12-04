"use client";

import { useSyncExternalStore } from "react";

type Theme = "light" | "dark";

/**
 * Sun/moon switch. The initial theme is applied before first paint by the
 * inline script in app/layout.tsx (stored choice, else the OS preference);
 * this component only mirrors it and lets the visitor change it.
 */
function subscribe(onChange: () => void) {
  window.addEventListener("themechange", onChange);
  return () => window.removeEventListener("themechange", onChange);
}
const getTheme = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

const ICON = {
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

export default function ThemeToggle() {
  // null on the server / first render: the real theme is only known client-side.
  const theme = useSyncExternalStore<Theme | null>(subscribe, getTheme, () => null);

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    document.getElementById("theme-color-meta")?.setAttribute("content", next === "dark" ? "#14171c" : "#f3f1ec");
    try {
      localStorage.setItem("theme", next);
    } catch {
      /* private mode: the choice just won't persist */
    }
    window.dispatchEvent(new Event("themechange"));
  }

  const isDark = theme === "dark";
  return (
    <button
      type="button"
      onClick={toggle}
      // Before hydration we don't know the theme; keep the label neutral.
      aria-label={theme === null ? "Toggle color theme" : isDark ? "Switch to light theme" : "Switch to dark theme"}
      aria-pressed={theme === null ? undefined : isDark}
      className="theme-toggle material-trim grid h-11 w-11 place-items-center rounded-[var(--r-sm)] text-[var(--ink-700)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-500)]"
    >
      <svg {...ICON} className="icon-sun">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
      </svg>
      <svg {...ICON} className="icon-moon">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
    </button>
  );
}
