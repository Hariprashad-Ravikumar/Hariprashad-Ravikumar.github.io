"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from "framer-motion";
import Container from "./Container";
import Picture from "@/components/ui/Picture";
import { springDefault, springPress } from "@/lib/springs";
import { useSpotlight } from "@/lib/useSpotlight";
import ThemeToggle from "./ThemeToggle";
import CommandMenu, { SearchButton } from "./CommandMenu";

const LINKS = [
  { href: "/projects/wd-internship-2026", label: "Work Experience" },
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

/** A glass-tinted nav link — always has its own tint+border so it stays
 * legible regardless of what's behind Nav's own (near-transparent) chrome.
 * Hover deepens the tint and shifts the border to the accent hue, with the
 * existing pointer-driven spotlight glow layered on top; the active page
 * gets a brand-tinted border instead. */
function NavPill({ href, label, active }: { href: string; label: string; active: boolean }) {
  const ref = useSpotlight<HTMLAnchorElement>();
  return (
    <MotionLink
      ref={ref}
      href={href}
      aria-current={active ? "page" : undefined}
      whileTap={{ scale: 0.96 }}
      transition={springPress}
      className={`nav-pill material-trim spotlight text-vibrant inline-flex min-h-11 items-center rounded-[var(--r-sm)] px-3 text-sm transition-colors ${
        active ? "text-[var(--brand-900)]" : "text-[var(--ink-500)]"
      }`}
    >
      {label}
    </MotionLink>
  );
}

export default function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { scrollY } = useScroll();
  const rawProgress = useTransform(scrollY, [0, SCROLL_RAMP], [0, 1], { clamp: true });
  const progress = useSpring(rawProgress, springDefault);

  const backdropBlur = useTransform(progress, (v) => `blur(${v * 40}px) saturate(180%)`);
  const backgroundOpacity = useTransform(progress, [0, 1], [0, 0.05]);
  const borderOpacity = useTransform(progress, [0, 1], [0, 0.55]);
  const shadowOpacity = useTransform(progress, [0, 1], [0, 1]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <>
      <motion.header
        className="material-chrome sticky top-0 z-50 border-t-0"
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
            {/* Avatar + name: one link home. The name shortens or hides where
                the row is tight — under 360px it's hidden, phones under 420px
                show "Hariprashad", and from md to lg (where the full link row
                already fills the bar) it's hidden; lg shows the first name,
                xl the full name. */}
            <Link
              href="/"
              aria-label="Hariprashad Ravikumar, home"
              className="group mr-3 flex min-w-0 shrink-0 items-center gap-2.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-500)]"
            >
              <span className="relative block h-14 w-14 shrink-0">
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
              <span
                aria-hidden="true"
                className="whitespace-nowrap text-[16px] leading-none font-bold! tracking-[-0.01em] text-[var(--ink-900)] max-[359px]:hidden md:max-lg:hidden lg:text-[17px]"
              >
                Hariprashad
                <span className="hidden min-[420px]:max-md:inline xl:inline"> Ravikumar</span>
              </span>
            </Link>

            <ul className="hidden items-center gap-1.5 md:flex">
              {LINKS.map((link) => (
                <li key={link.href}>
                  <NavPill href={link.href} label={link.label} active={pathname === link.href} />
                </li>
              ))}
              <li>
                <SearchButton />
              </li>
              <li>
                <ThemeToggle />
              </li>
            </ul>

            <div className="flex items-center gap-1 md:hidden">
            <SearchButton />
            <ThemeToggle />
            <button
              type="button"
              aria-label="Toggle menu"
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className="flex h-11 w-11 items-center justify-center rounded-[var(--r-sm)]"
            >
              <div className="flex flex-col gap-1.5">
                <span
                  className={`h-0.5 w-6 bg-[var(--ink-900)] transition-transform duration-200 ${open ? "translate-y-2 rotate-45" : ""}`}
                />
                <span
                  className={`h-0.5 w-6 bg-[var(--ink-900)] transition-opacity duration-200 ${open ? "opacity-0" : ""}`}
                />
                <span
                  className={`h-0.5 w-6 bg-[var(--ink-900)] transition-transform duration-200 ${open ? "-translate-y-2 -rotate-45" : ""}`}
                />
              </div>
            </button>
            </div>
          </nav>
        </Container>
      </motion.header>

      <CommandMenu />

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
            initial={{ opacity: 0, scale: 0.98, backdropFilter: "blur(0px) saturate(100%)" }}
            animate={{ opacity: 1, scale: 1, backdropFilter: "blur(40px) saturate(180%)" }}
            exit={{ opacity: 0, scale: 0.98, backdropFilter: "blur(0px) saturate(100%)" }}
            transition={springDefault}
            style={{ transformOrigin: "top", WebkitBackdropFilter: "blur(40px) saturate(180%)" }}
            className="material-chrome mobile-nav-panel fixed inset-0 top-16 z-40 md:hidden"
          >
            <Container>
              <ul className="flex flex-col gap-2 py-6">
                {LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="block rounded-[var(--r-sm)] px-3 py-3 text-lg font-medium text-[var(--ink-900)] hover:bg-[var(--surface-50)]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
