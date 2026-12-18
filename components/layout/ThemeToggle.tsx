"use client";

import { useSyncExternalStore } from "react";
import { MoonIcon, SunIcon } from "@/components/ui/icons";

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

export default function ThemeToggle() {
  // null on the server / first render: the real theme is only known client-side.
  const theme = useSyncExternalStore<Theme | null>(subscribe, getTheme, () => null);

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    document.getElementById("theme-color-meta")?.setAttribute("content", next === "dark" ? "#000000" : "#ffffff");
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
      <SunIcon className="icon-sun h-5 w-5" />
      <MoonIcon className="icon-moon h-5 w-5" />
    </button>
  );
}
