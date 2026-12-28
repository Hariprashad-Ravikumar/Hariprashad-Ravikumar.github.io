"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from "framer-motion";
import Container from "./Container";
import Picture from "@/components/ui/Picture";
import { springDefault, springPress } from "@/lib/springs";
import ThemeToggle from "./ThemeToggle";
import CommandMenu, { SearchButton } from "./CommandMenu";
import PageInspector, { PageInspectorButton } from "./PageInspector";
import SkillMapHost, { MapButton } from "@/components/map/MapButton";
import type { BuildInfo } from "@/lib/build-info";

const LINKS = [
  { href: "/projects/wd-internship-2026", label: "Work experience" },
  { href: "/research", label: "Research" },
  { href: "/projects", label: "Projects" },
  { href: "/publications", label: "Publications" },
  { href: "/talks", label: "Talks" },
  { href: "/resume", label: "Résumé" },
  { href: "/contact", label: "Contact" },
];

// Scroll distance (px) over which the nav ramps from transparent to full
// chrome material — a continuous interpolation, not a hard step.
const SCROLL_RAMP = 80;

const MotionLink = motion.create(Link);

/** Plain text nav link, Apple style: no box. Hover gives a faint tint;
 * the current page gets a soft filled pill so you can see where you are. */
function NavPill({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <MotionLink
      href={href}
      aria-current={active ? "page" : undefined}
      whileTap={{ scale: 0.96 }}
      transition={springPress}
      className={`nav-pill inline-flex min-h-11 items-center rounded-full px-3 text-sm font-medium transition-colors ${
        active ? "text-[var(--ink-900)]" : "text-[var(--ink-500)] hover:text-[var(--ink-900)]"
      }`}
    >
      {label}
    </MotionLink>
  );
}

/** Pathnames come back with a trailing slash (trailingSlash: true), while
 * LINKS have none; compare without it. Case studies count as Projects,
 * except the WD one, which is Work experience. */
function normalize(path: string) {
  return path.replace(/\/+$/, "") || "/";
}
function isActive(pathname: string, href: string) {
  const p = normalize(pathname);
  if (p === href) return true;
  if (href === "/projects") {
    return p.startsWith("/projects/") && !p.startsWith("/projects/wd-internship-2026");
  }
  return false;
}

export default function Nav({ build }: { build: BuildInfo }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { scrollY } = useScroll();
  const rawProgress = useTransform(scrollY, [0, SCROLL_RAMP], [0, 1], { clamp: true });
  const progress = useSpring(rawProgress, springDefault);

  const backdropBlur = useTransform(progress, (v) => `blur(${v * 24}px) saturate(${100 + v * 20}%)`);
  const backgroundOpacity = useTransform(progress, [0, 1], [0, 0.82]);
  const borderOpacity = useTransform(progress, [0, 1], [0, 0.55]);
  const shadowOpacity = useTransform(progress, [0, 1], [0, 1]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // While the menu is open the page behind it stays put, and Escape closes it.
  useEffect(() => {
    if (!open) return;
    // Lock the root element only. If body were also set, body would become
    // its own scroll box and the sticky header would slide out of view.
    const root = document.documentElement;
    const prevRoot = root.style.overflow;
    root.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = prevRoot;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <motion.header
        data-menu-open={open ? "" : undefined}
        className="site-header material-chrome sticky top-0 z-50 border-t-0"
        style={{
          backdropFilter: backdropBlur,
          WebkitBackdropFilter: backdropBlur,
          backgroundColor: useTransform(backgroundOpacity, (o) => `rgb(var(--chrome-rgb) / ${o})`),
          borderBottom: useTransform(borderOpacity, (o) => `1px solid rgb(var(--chrome-rgb) / ${o})`),
          boxShadow: useTransform(shadowOpacity, (o) =>
            o > 0.05 ? "var(--glass-chrome-shadow)" : "none",
          ),
        }}
      >
        <Container>
          <nav className="flex h-16 items-center justify-between">
            {/* The avatar alone is the home link. */}
            <Link
              href="/"
              aria-label="Home"
              onClick={(e) => {
                // Already home: tapping the photo scrolls back to the top,
                // smoothly unless the visitor asks for reduced motion.
                if (pathname !== "/") return;
                e.preventDefault();
                const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
              }}
              className="group mr-3 block shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-500)]"
            >
              <span className="relative block h-14 w-14">
                <span className="avatar-ring absolute inset-0 rounded-full" aria-hidden="true" />
                <span className="material-trim absolute inset-[3px] block overflow-hidden rounded-full shadow-[var(--shadow-sm)] transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
                  <Picture
                    src="/images/hero/headshot"
                    alt=""
                    width={96}
                    height={96}
                    sizes="56px"
                    className="h-full w-full object-cover"
                  />
                </span>
              </span>
            </Link>

            <ul className="hidden items-center gap-1 lg:flex">
              {LINKS.map((link) => (
                <li key={link.href}>
                  <NavPill href={link.href} label={link.label} active={isActive(pathname, link.href)} />
                </li>
              ))}
              <li aria-hidden="true" className="mx-2 h-6 w-px bg-[var(--line)]" />
              <li className="flex items-center gap-1.5">
                <SearchButton />
                <MapButton />
                <PageInspectorButton />
                <ThemeToggle />
              </li>
            </ul>

            <div className="flex items-center gap-1.5 lg:hidden">
            <SearchButton />
            <MapButton />
            <PageInspectorButton />
            <ThemeToggle />
            <button
              type="button"
              aria-label="Toggle menu"
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className="material-trim flex h-11 w-11 items-center justify-center rounded-[var(--r-sm)]"
            >
              <div className="flex flex-col gap-[5px]">
                <span
                  className={`h-0.5 w-5 bg-[var(--ink-900)] transition-transform duration-200 ${open ? "translate-y-[7px] rotate-45" : ""}`}
                />
                <span
                  className={`h-0.5 w-5 bg-[var(--ink-900)] transition-opacity duration-200 ${open ? "opacity-0" : ""}`}
                />
                <span
                  className={`h-0.5 w-5 bg-[var(--ink-900)] transition-transform duration-200 ${open ? "-translate-y-[7px] -rotate-45" : ""}`}
                />
              </div>
            </button>
            </div>
          </nav>
        </Container>
      </motion.header>

      <CommandMenu />
      <PageInspector build={build} />
      <SkillMapHost />

      {/* Rendered as a sibling of motion.header, not a descendant — that
          header carries an inline `backdrop-filter`, which (like `transform`)
          establishes a new containing block for `position: fixed`
          descendants. Nested here, this panel's fixed positioning would
          resolve against the ~64px-tall header instead of the viewport,
          collapsing it to a sliver. */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="mobile-nav-panel fixed inset-0 z-40 overflow-y-auto overscroll-contain pt-16 lg:hidden"
          >
            <Container>
              <ul className="flex flex-col py-4">
                {LINKS.map((link) => {
                  const active = isActive(pathname, link.href);
                  return (
                    <li key={link.href} className="border-b border-[var(--line)] last:border-b-0">
                      <Link
                        href={link.href}
                        aria-current={active ? "page" : undefined}
                        onClick={() => setOpen(false)}
                        className={`flex min-h-14 items-center justify-between text-lg ${
                          active ? "font-semibold text-[var(--brand-500)]" : "font-medium text-[var(--ink-900)]"
                        }`}
                      >
                        {link.label}
                        {active && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--brand-500)]" />}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
