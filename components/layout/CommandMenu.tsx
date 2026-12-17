"use client";

import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type React from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { springDefault } from "@/lib/springs";
import { PROJECTS } from "@/content/projects";
import { PEER_REVIEWED } from "@/content/publications";
import { CERTIFICATIONS, INDUSTRY_EXPERIENCE } from "@/content/resume";

/* ---------------------------------------------------------------------------
 * Static index: pages and key sections only (titles, not full text). Built
 * from the same content files the pages render, so it never drifts.
 * ------------------------------------------------------------------------- */

type Item = {
  id: string;
  label: string;
  group: "Pages" | "Sections" | "Projects" | "Publications" | "Experience" | "Certificates" | "Actions";
  href?: string;
  action?: "email";
  external?: boolean;
  keywords?: string;
};

const PAGES: Item[] = [
  { id: "p-home", label: "Home", group: "Pages", href: "/", keywords: "start main" },
  { id: "p-work", label: "Work experience", group: "Pages", href: "/projects/wd-internship-2026/", keywords: "western digital hamr internship industry" },
  { id: "p-research", label: "Research", group: "Pages", href: "/research/", keywords: "lattice qcd physics phd usqcd conformal" },
  { id: "p-projects", label: "Projects", group: "Pages", href: "/projects/", keywords: "portfolio code" },
  { id: "p-pubs", label: "Publications", group: "Pages", href: "/publications/", keywords: "papers journal arxiv" },
  { id: "p-talks", label: "Talks", group: "Pages", href: "/talks/", keywords: "presentations slides seminars conference" },
  { id: "p-resume", label: "Résumé", group: "Pages", href: "/resume/", keywords: "resume cv" },
  { id: "p-contact", label: "Contact", group: "Pages", href: "/contact/", keywords: "reach linkedin" },
];

const SECTIONS: Item[] = [
  { id: "s-exp", label: "Experience timeline", group: "Sections", href: "/#experience", keywords: "jobs roles" },
  { id: "s-edu", label: "Education", group: "Sections", href: "/#education", keywords: "degrees phd masters nmsu nit jalandhar" },
  { id: "r-industry", label: "Résumé: Industry experience", group: "Sections", href: "/resume/#industry", keywords: "resume work" },
  { id: "r-education", label: "Résumé: Education", group: "Sections", href: "/resume/#education", keywords: "resume degrees" },
  { id: "r-skills", label: "Résumé: Technical skills", group: "Sections", href: "/resume/#skills", keywords: "resume tools languages" },
  { id: "r-research", label: "Résumé: Research experience", group: "Sections", href: "/resume/#research", keywords: "resume" },
  { id: "r-pubs", label: "Résumé: Publications", group: "Sections", href: "/resume/#publications", keywords: "resume papers" },
  { id: "r-awards", label: "Résumé: Awards", group: "Sections", href: "/resume/#awards", keywords: "resume honors" },
  { id: "r-certs", label: "Résumé: Certifications", group: "Sections", href: "/resume/#certifications", keywords: "resume certificates courses" },
  { id: "r-schools", label: "Résumé: Schools and workshops", group: "Sections", href: "/resume/#schools", keywords: "resume summer school" },
  { id: "r-teaching", label: "Résumé: Teaching", group: "Sections", href: "/resume/#teaching", keywords: "resume ta" },
];

const ACTIONS: Item[] = [
  { id: "a-email", label: "Email", group: "Actions", action: "email", keywords: "mail contact message" },
  { id: "a-cv", label: "Download résumé PDF", group: "Actions", href: "/cv/CV_HARI.pdf", external: true, keywords: "resume cv pdf download" },
];

const INDEX: Item[] = [
  ...PAGES,
  ...ACTIONS,
  ...SECTIONS,
  ...PROJECTS.map<Item>((p) => ({
    id: `pr-${p.slug}`,
    label: p.title,
    group: "Projects",
    href: p.hasCaseStudy ? `/projects/${p.slug}/` : "/projects/",
    keywords: p.tags.join(" "),
  })),
  ...PEER_REVIEWED.map<Item>((pub, i) => ({
    id: `pub-${i}`,
    label: pub.title,
    group: "Publications",
    href: "/publications/",
    keywords: pub.venue,
  })),
  ...INDUSTRY_EXPERIENCE.map<Item>((e, i) => ({
    id: `ex-${i}`,
    label: `${e.role}, ${e.org}`,
    group: "Experience",
    href: "/resume/#industry",
  })),
  ...CERTIFICATIONS.map<Item>((c, i) => ({
    id: `ce-${i}`,
    label: c.title,
    group: "Certificates",
    href: "/resume/#certifications",
    keywords: c.org ?? "",
  })),
];

const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const FOLDED = INDEX.map((item) => ({
  item,
  label: fold(item.label),
  rest: fold(`${item.group} ${item.keywords ?? ""}`),
}));

/** Every word typed must appear; title matches (and word starts) rank first. */
function search(query: string): Item[] {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [...PAGES, ...ACTIONS];
  const scored: { item: Item; score: number }[] = [];
  for (const { item, label, rest } of FOLDED) {
    let score = 0;
    let ok = true;
    for (const w of words) {
      const at = label.indexOf(w);
      if (at === 0) score += 4;
      else if (at > 0) score += label[at - 1] === " " ? 3 : 2;
      else if (rest.includes(w)) score += 1;
      else {
        ok = false;
        break;
      }
    }
    if (ok) scored.push({ item, score });
  }
  const top = scored.sort((a, b) => b.score - a.score).slice(0, 12).map((s) => s.item);
  // Keep rows of one kind together, kinds ordered by their best match.
  const order: string[] = [];
  for (const it of top) if (!order.includes(it.group)) order.push(it.group);
  return order.flatMap((g) => top.filter((it) => it.group === g));
}

/** Wraps the typed words inside a label in <mark>, accent-insensitively. */
function highlight(label: string, query: string) {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return label;
  const folded = fold(label);
  const hit = new Array(label.length).fill(false);
  for (const w of words) {
    let at = folded.indexOf(w);
    while (at !== -1) {
      for (let k = at; k < at + w.length && k < label.length; k++) hit[k] = true;
      at = folded.indexOf(w, at + w.length);
    }
  }
  const parts: React.ReactNode[] = [];
  let i = 0;
  while (i < label.length) {
    let j = i;
    while (j < label.length && hit[j] === hit[i]) j++;
    const text = label.slice(i, j);
    parts.push(hit[i] ? <mark key={i} className="cmd-mark">{text}</mark> : text);
    i = j;
  }
  return parts;
}

/* ------------------------------------------------------------------------- */

const OPEN_EVENT = "open-command-menu";

function openMenu() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

function SearchIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true" className={className}>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </svg>
  );
}

/** Header button that opens the search menu, with a ⌘K / Ctrl K hint on wide screens. */
export function SearchButton() {
  const [mac, setMac] = useState(true);
  useEffect(() => {
    // Platform is only known in the browser; default to ⌘ for the first paint.
    setMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
  }, []);
  return (
    <button
      type="button"
      onClick={openMenu}
      aria-label={mac ? "Search the site (⌘K)" : "Search the site (Ctrl K)"}
      title={mac ? "Search (⌘K)" : "Search (Ctrl K)"}
      aria-keyshortcuts="Meta+K Control+K"
      className="nav-pill material-trim text-vibrant inline-flex h-11 w-11 items-center justify-center rounded-[var(--r-sm)] text-sm text-[var(--ink-500)] transition-colors hover:text-[var(--ink-900)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-500)]"
    >
      <SearchIcon className="h-[18px] w-[18px]" />
    </button>
  );
}

/** The palette itself. Mount once (in Nav); it portals to <body>. */
export default function CommandMenu() {
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const results = useMemo(() => search(query), [query]);

  const show = useCallback(() => {
    returnFocusRef.current = document.activeElement as HTMLElement | null;
    setQuery("");
    setActive(0);
    setUsed(true);
    setOpen(true);
  }, []);

  const close = useCallback((restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) returnFocusRef.current?.focus();
  }, []);

  // ⌘K / Ctrl K anywhere toggles the menu; the header button sends an event.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) close();
        else show();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_EVENT, show);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_EVENT, show);
    };
  }, [open, show, close]);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 10);
    document.body.style.overflow = "hidden";
    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = "";
    };
  }, [open]);

  // Keep the highlighted row in view.
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const choose = (item: Item) => {
    close(false);
    if (item.action === "email") {
      // Open the existing "Show email" check (the footer always has one).
      window.setTimeout(() => {
        document.querySelector<HTMLElement>("[data-email-reveal]")?.click();
      }, 50);
      return;
    }
    if (!item.href) return;
    if (item.external) {
      window.open(item.href, "_blank", "noopener,noreferrer");
      return;
    }
    router.push(item.href);
  };

  const onInputKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (results.length ? (i + 1) % results.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (results.length ? (i - 1 + results.length) % results.length : 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const item = results[active];
      if (item) choose(item);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    }
  };

  if (!used) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.001 : 0.18 }}
          className="fixed inset-0 z-[110] flex items-start justify-center bg-black/40 px-4 pt-[12vh] backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search the site"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: -8 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: -8 }}
            transition={reducedMotion ? { duration: 0.12 } : springDefault}
            className="material-surface w-full max-w-[560px] overflow-hidden rounded-[var(--r-lg)] text-[var(--ink-900)] shadow-[var(--shadow-lg)]"
          >
            <div className="flex items-center gap-3 border-b border-[var(--glass-surface-border)] px-4">
              <SearchIcon className="h-[18px] w-[18px] shrink-0 text-[var(--ink-500)]" />
              <input
                ref={inputRef}
                type="text"
                role="combobox"
                aria-expanded="true"
                aria-controls="command-menu-results"
                aria-activedescendant={results[active] ? `cmd-${results[active].id}` : undefined}
                aria-autocomplete="list"
                autoComplete="off"
                spellCheck={false}
                placeholder="Search pages, projects, papers…"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                }}
                onKeyDown={onInputKey}
                className="h-14 w-full bg-transparent text-[16px] text-[var(--ink-900)] outline-none placeholder:text-[var(--ink-500)]"
              />
              <kbd className="hidden shrink-0 rounded-[6px] border border-[var(--glass-surface-border)] px-1.5 py-0.5 font-sans text-[11px] leading-none text-[var(--ink-500)] sm:inline">
                esc
              </kbd>
            </div>

            <ul
              id="command-menu-results"
              ref={listRef}
              role="listbox"
              aria-label="Results"
              className="cmd-scroll max-h-[min(60vh,420px)] overflow-y-auto overscroll-contain p-2"
            >
              {results.length === 0 && (
                <li className="text-small px-3 py-6 text-center text-[var(--ink-500)]">No matches</li>
              )}
              {results.map((item, i) => (
                <Fragment key={item.id}>
                  {(i === 0 || results[i - 1].group !== item.group) && (
                    <li
                      role="presentation"
                      className="px-3 pt-3 pb-1 text-[11px] font-semibold tracking-[0.08em] text-[var(--ink-500)] uppercase first:pt-1"
                    >
                      {item.group}
                    </li>
                  )}
                  <li
                    id={`cmd-${item.id}`}
                    data-index={i}
                    role="option"
                    aria-selected={i === active}
                    onMouseMove={() => setActive(i)}
                    onClick={() => choose(item)}
                    className={`flex cursor-pointer items-center gap-3 rounded-[var(--r-sm)] px-3 py-2.5 ${
                      i === active ? "bg-[var(--brand-500)]/12 text-[var(--ink-900)]" : "text-[var(--ink-700)]"
                    }`}
                  >
                    <span className="min-w-0 truncate text-[15px]">{highlight(item.label, query)}</span>
                  </li>
                </Fragment>
              ))}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
