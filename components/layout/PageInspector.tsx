"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useDragControls, useReducedMotion, type PanInfo } from "framer-motion";
import type { BuildInfo } from "@/lib/build-info";

/**
 * "How this page loaded": a header button that opens a panel with numbers the
 * visitor's own browser measured (Navigation and Resource Timing APIs) and a
 * small diagram of how the site is built and served. Nothing is estimated or
 * simulated, and nothing is sent anywhere: where a browser doesn't expose a
 * value, the panel says so instead of guessing.
 */

const REPO = "Hariprashad-Ravikumar/hariprashad-ravikumar.github.io";

// ---------- measuring -------------------------------------------------------

type Group = "Scripts" | "Styles" | "Fonts" | "Images" | "Data" | "Other";
const GROUP_ORDER: Group[] = ["Scripts", "Styles", "Fonts", "Images", "Data", "Other"];

type GroupStat = { files: number; cached: number; transferred: number; size: number; hidden: number };

type Measurement = {
  navPath: string;
  ttfb: number | null;
  domReady: number | null;
  loaded: number | null;
  lcp: number | null;
  lcpSupported: boolean;
  protocol: string | null;
  sizesSupported: boolean;
  files: number;
  cached: number;
  hidden: number; // cross-origin files whose size the other server doesn't share
  transferred: number; // bytes that came over the network
  size: number; // bytes the page actually used (decoded)
  groups: Record<Group, GroupStat>;
};

function groupOf(entry: PerformanceResourceTiming): Group {
  const path = (() => {
    try {
      return new URL(entry.name).pathname.toLowerCase();
    } catch {
      return entry.name.toLowerCase();
    }
  })();
  if (/\.(woff2?|ttf|otf)$/.test(path)) return "Fonts";
  if (/\.(png|jpe?g|webp|avif|gif|svg|ico)$/.test(path) || entry.initiatorType === "img") return "Images";
  if (/\.css$/.test(path) || entry.initiatorType === "css") return "Styles";
  if (/\.m?js$/.test(path) || entry.initiatorType === "script") return "Scripts";
  if (entry.initiatorType === "fetch" || entry.initiatorType === "xmlhttprequest" || /\.(json|txt)$/.test(path))
    return "Data";
  return "Other";
}

function emptyGroups(): Record<Group, GroupStat> {
  return Object.fromEntries(
    GROUP_ORDER.map((g) => [g, { files: 0, cached: 0, transferred: 0, size: 0, hidden: 0 }]),
  ) as Record<Group, GroupStat>;
}

function measure(lcp: number | null, lcpSupported: boolean): Measurement | null {
  if (typeof performance === "undefined" || !performance.getEntriesByType) return null;
  const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  const resources = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
  const origin = window.location.origin;
  const sizesSupported = !!nav && "transferSize" in nav;

  const groups = emptyGroups();
  let files = 0;
  let cached = 0;
  let hidden = 0;
  let transferred = 0;
  let size = 0;

  const count = (entry: PerformanceResourceTiming, group: Group | null) => {
    const sameOrigin = entry.name.startsWith(origin);
    const g = group ? groups[group] : null;
    // No bytes reported at all: a cross-origin server that doesn't send
    // Timing-Allow-Origin hides sizes, and a same-origin request with no body
    // (cancelled, or a bare HEAD) has nothing to count. Neither goes in the totals.
    if (entry.decodedBodySize === 0 && entry.transferSize === 0) {
      if (!sameOrigin) {
        hidden += 1;
        if (g) g.hidden += 1;
      }
      return;
    }
    files += 1;
    if (g) g.files += 1;
    const fromCache = entry.transferSize === 0 && entry.decodedBodySize > 0;
    if (fromCache) {
      cached += 1;
      if (g) g.cached += 1;
    }
    transferred += entry.transferSize;
    size += entry.decodedBodySize;
    if (g) {
      g.transferred += entry.transferSize;
      g.size += entry.decodedBodySize;
    }
  };

  if (nav) count(nav, null);
  for (const r of resources) count(r, groupOf(r));

  const ms = (v: number | undefined) => (typeof v === "number" && v > 0 ? v : null);
  let navPath = window.location.pathname;
  try {
    if (nav) navPath = new URL(nav.name).pathname;
  } catch {
    /* keep the current path */
  }

  return {
    navPath,
    ttfb: nav ? ms(nav.responseStart - nav.startTime) : null,
    domReady: nav ? ms(nav.domContentLoadedEventEnd) : null,
    loaded: nav ? ms(nav.loadEventEnd) : null,
    lcp,
    lcpSupported,
    protocol: nav?.nextHopProtocol || null,
    sizesSupported,
    files,
    cached,
    hidden,
    transferred,
    size,
    groups,
  };
}

// The largest paint has to be observed; buffered entries cover what happened
// before the panel was opened. Browsers without the API (Safari) say so.
let lcpValue: number | null = null;
let lcpSupported = false;
let lcpStarted = false;
function startLcpObserver() {
  if (lcpStarted || typeof PerformanceObserver === "undefined") return;
  lcpStarted = true;
  lcpSupported = (PerformanceObserver.supportedEntryTypes || []).includes("largest-contentful-paint");
  if (!lcpSupported) return;
  try {
    new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const last = entries[entries.length - 1];
      if (last) lcpValue = last.startTime;
    }).observe({ type: "largest-contentful-paint", buffered: true });
  } catch {
    lcpSupported = false;
  }
}

// ---------- live facts about the pipeline -----------------------------------

type Run = { finished: string; ok: boolean } | null | "unavailable";
type Edge = {
  status: "ok" | "unavailable";
  cache?: string | null; // HIT / MISS from the CDN
  pop?: string | null; // edge location code
  age?: number | null; // seconds the copy has sat in the edge cache
  lastModified?: string | null; // when GitHub Pages last published
};

async function latestRun(workflow: string, signal: AbortSignal): Promise<Run> {
  try {
    const res = await fetch(
      `https://api.github.com/repos/${REPO}/actions/workflows/${workflow}/runs?per_page=1&status=completed`,
      { signal, headers: { Accept: "application/vnd.github+json" } },
    );
    if (!res.ok) return "unavailable";
    const data = (await res.json()) as { workflow_runs?: { updated_at?: string; conclusion?: string }[] };
    const run = data.workflow_runs?.[0];
    if (!run?.updated_at) return null;
    return { finished: run.updated_at, ok: run.conclusion === "success" };
  } catch {
    return "unavailable";
  }
}

async function readEdge(signal: AbortSignal): Promise<Edge> {
  try {
    const res = await fetch(window.location.href, { method: "HEAD", cache: "no-store", signal });
    if (!res.ok) return { status: "unavailable" };
    const served = res.headers.get("x-served-by");
    const cache = res.headers.get("x-cache");
    const age = res.headers.get("age");
    return {
      status: "ok",
      cache: cache ? cache.split(",").pop()!.trim() : null,
      pop: served ? served.split(",").pop()!.trim().split("-").pop() || null : null,
      age: age !== null && !Number.isNaN(Number(age)) ? Number(age) : null,
      lastModified: res.headers.get("last-modified"),
    };
  } catch {
    return { status: "unavailable" };
  }
}

// ---------- formatting ------------------------------------------------------

function fmtMs(v: number | null) {
  if (v === null) return "–";
  return v < 1000 ? `${Math.round(v)} ms` : `${(v / 1000).toFixed(2)} s`;
}

function fmtBytes(b: number) {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${Math.round(b / 1024)} KB`;
  return `${(b / (1024 * 1024)).toFixed(1)} MB`;
}

function fmtWhen(iso: string | null | undefined) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

function fmtDay(ymd: string | null) {
  if (!ymd) return null;
  const d = new Date(`${ymd}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

function fmtAgo(iso: string | null | undefined) {
  if (!iso) return null;
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return null;
  const mins = Math.round((Date.now() - t) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 48) return `${hrs} h ago`;
  return `${Math.round(hrs / 24)} days ago`;
}

function fmtAge(s: number) {
  if (s < 60) return `${s} s`;
  if (s < 3600) return `${Math.round(s / 60)} min`;
  return `${Math.round(s / 3600)} h`;
}

// ---------- pieces ----------------------------------------------------------

const ICON = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

function GaugeIcon({ className }: { className?: string }) {
  return (
    <svg {...ICON} className={className}>
      <path d="M3.34 19a10 10 0 1 1 17.32 0" />
      <path d="m12 14 4-4" />
      <circle cx="12" cy="14" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-[var(--r-sm)] bg-[var(--surface-50)] px-3.5 py-3">
      <dt className="text-[12px] font-medium text-[var(--ink-500)]">{label}</dt>
      <dd className="mt-0.5 text-[22px] font-semibold tracking-[-0.02em] tabular-nums text-[var(--ink-900)]">{value}</dd>
      {note && <dd className="text-[11px] leading-snug text-[var(--ink-500)]">{note}</dd>}
    </div>
  );
}

type Step = { title: string; detail: string; when: string | null; whenNote?: string | null };

function Pipeline({ steps }: { steps: Step[] }) {
  return (
    <ol className="relative">
      {steps.map((s, i) => (
        <li key={s.title} className="relative flex gap-3 pb-4 last:pb-0">
          {i < steps.length - 1 && (
            <span
              aria-hidden="true"
              className="absolute left-[9px] top-5 h-[calc(100%-12px)] w-px bg-[var(--line)]"
            />
          )}
          <span
            aria-hidden="true"
            className="relative mt-1 grid h-[19px] w-[19px] shrink-0 place-items-center rounded-full border border-[var(--brand-500)] bg-[var(--surface-0)]"
          >
            <span className="h-[7px] w-[7px] rounded-full bg-[var(--brand-500)]" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[var(--ink-900)]">{s.title}</p>
            <p className="text-[13px] leading-snug text-[var(--ink-500)]">{s.detail}</p>
            {s.when && (
              <p className="mt-0.5 text-[13px] tabular-nums text-[var(--ink-700)]">
                {s.when}
                {s.whenNote ? <span className="text-[var(--ink-500)]"> · {s.whenNote}</span> : null}
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

// ---------- the panel -------------------------------------------------------

const OPEN_EVENT = "page-inspector:open";

export function PageInspectorButton() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    startLcpObserver();
    const onState = (e: Event) => setOpen((e as CustomEvent<boolean>).detail);
    window.addEventListener("page-inspector:state", onState);
    return () => window.removeEventListener("page-inspector:state", onState);
  }, []);
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}
      aria-label="How this page loaded"
      title="How this page loaded"
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-controls="page-inspector"
      className="nav-pill material-trim text-vibrant inline-flex h-11 w-11 items-center justify-center rounded-[var(--r-sm)] text-[var(--ink-500)] transition-colors hover:text-[var(--ink-900)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-500)]"
    >
      <GaugeIcon className="h-[18px] w-[18px]" />
    </button>
  );
}

export default function PageInspector({ build }: { build: BuildInfo }) {
  const reducedMotion = useReducedMotion();
  const dragControls = useDragControls();
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);
  const [wide, setWide] = useState(true);
  const [m, setM] = useState<Measurement | null>(null);
  const [runs, setRuns] = useState<{ scholar: Run; github: Run; deploy: Run } | null>(null);
  const [edge, setEdge] = useState<Edge | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const descId = useId();

  const show = useCallback(() => {
    returnFocusRef.current = document.activeElement as HTMLElement | null;
    setWide(window.matchMedia("(min-width: 640px)").matches);
    setUsed(true);
    setOpen(true);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    returnFocusRef.current?.focus();
  }, []);

  useEffect(() => {
    window.addEventListener(OPEN_EVENT, show);
    return () => window.removeEventListener(OPEN_EVENT, show);
  }, [show]);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("page-inspector:state", { detail: open }));
    if (!open) return;

    // Read the browser's numbers now, and again once the page finishes loading.
    const read = () => setM(measure(lcpValue, lcpSupported));
    read();
    const again = window.setTimeout(read, 1200);
    window.addEventListener("load", read);

    const ctrl = new AbortController();
    Promise.all([
      latestRun("scholar.yml", ctrl.signal),
      latestRun("github-contributions.yml", ctrl.signal),
      latestRun("deploy.yml", ctrl.signal),
    ]).then(([scholar, github, deploy]) => setRuns({ scholar, github, deploy }));
    readEdge(ctrl.signal).then(setEdge);

    const focus = window.setTimeout(() => closeRef.current?.focus(), 20);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      ctrl.abort();
      window.clearTimeout(again);
      window.clearTimeout(focus);
      window.removeEventListener("load", read);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  // Esc closes; Tab stays inside the panel.
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
      return;
    }
    if (e.key !== "Tab" || !panelRef.current) return;
    const focusable = panelRef.current.querySelectorAll<HTMLElement>(
      'button, a[href], [tabindex]:not([tabindex="-1"])',
    );
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  if (!used) return null;

  const runLine = (run: Run | undefined, fallbackDay: string | null): Pick<Step, "when" | "whenNote"> => {
    if (run && run !== "unavailable") {
      return { when: `Last ran ${fmtWhen(run.finished)}`, whenNote: run.ok ? fmtAgo(run.finished) : "last run failed, site kept the previous data" };
    }
    const day = fmtDay(fallbackDay);
    if (!runs) return { when: day ? `Data from ${day}` : null, whenNote: "checking GitHub…" };
    return { when: day ? `Data from ${day}` : null, whenNote: null };
  };

  const deployRun = runs?.deploy && runs.deploy !== "unavailable" ? runs.deploy : null;
  const steps: Step[] = [
    {
      title: "Google Scholar fetch",
      detail: "A GitHub Action reads citation counts once a day and saves them to data/scholar.json.",
      ...runLine(runs?.scholar, build.scholarUpdated),
    },
    {
      title: "GitHub stats fetch",
      detail: "A second daily Action saves contributions, repos and achievements to data/github-*.json.",
      ...runLine(runs?.github, build.githubUpdated),
    },
    {
      title: "Static build",
      detail: "Next.js turns the pages and those data files into plain HTML, CSS and JavaScript.",
      when: `Built ${fmtWhen(build.builtAt)}`,
      whenNote: fmtAgo(build.builtAt),
    },
    {
      title: "GitHub Pages CDN",
      detail:
        edge?.status === "ok"
          ? `Served from a nearby edge server${edge.pop ? ` (${edge.pop})` : ""}${
              edge.cache ? `, cache ${edge.cache === "HIT" ? "hit" : edge.cache === "MISS" ? "miss" : edge.cache}` : ""
            }${typeof edge.age === "number" ? `, copy cached ${fmtAge(edge.age)}` : ""}.`
          : edge
            ? "The edge server's details couldn't be read just now."
            : "Asking the edge server…",
      // The CDN's own Last-Modified is this page's publish time; the deploy
      // run is the fallback when the header isn't readable.
      when: edge?.lastModified ? `Published ${fmtWhen(edge.lastModified)}` : deployRun ? `Published ${fmtWhen(deployRun.finished)}` : null,
      whenNote: edge?.lastModified ? fmtAgo(edge.lastModified) : deployRun ? fmtAgo(deployRun.finished) : null,
    },
    {
      title: "Your browser",
      detail: m
        ? `${m.protocol ? `Fetched over ${m.protocol.toUpperCase().replace("H2", "HTTP/2").replace("H3", "HTTP/3")}. ` : ""}${
            m.loaded ? `Page fully loaded in ${fmtMs(m.loaded)}.` : "Still loading."
          }`
        : "Measuring…",
      when: null,
    },
  ];

  const networkShare = m && m.size > 0 ? Math.min(1, m.transferred / m.size) : 0;
  const onDifferentPage = m && m.navPath !== window.location.pathname;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="page-inspector"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.001 : 0.18 }}
          className="fixed inset-0 z-[105] bg-black/35 backdrop-blur-[2px]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <motion.div
            ref={panelRef}
            id="page-inspector"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descId}
            onKeyDown={onKeyDown}
            initial={reducedMotion ? { opacity: 0 } : wide ? { x: 32, opacity: 0 } : { y: "100%" }}
            animate={reducedMotion ? { opacity: 1 } : { x: 0, y: 0, opacity: 1 }}
            exit={reducedMotion ? { opacity: 0 } : wide ? { x: 32, opacity: 0 } : { y: "100%" }}
            // Phones: the sheet follows a finger dragged down from its handle or
            // title bar, snaps back on a short drag, and closes past ~120px or
            // on a quick flick. Only the top bar starts a drag, so the list
            // inside still scrolls normally.
            drag={wide ? false : "y"}
            dragListener={false}
            dragControls={dragControls}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 1 }}
            dragMomentum={false}
            dragSnapToOrigin
            onDragEnd={(_e, info: PanInfo) => {
              if (info.offset.y > 120 || info.velocity.y > 500) close();
            }}
            transition={reducedMotion ? { duration: 0.001 } : { type: "spring", stiffness: 420, damping: 38 }}
            className="material-surface fixed inset-x-0 bottom-0 flex max-h-[88dvh] flex-col overflow-hidden rounded-t-[var(--r-lg)] text-[var(--ink-900)] shadow-[var(--shadow-lg)] sm:inset-x-auto sm:bottom-3 sm:right-3 sm:top-3 sm:max-h-none sm:w-[420px] sm:rounded-[var(--r-lg)]"
          >
            <div
              className="touch-none select-none sm:touch-auto sm:select-auto"
              onPointerDown={(e) => {
                if (!wide) dragControls.start(e);
              }}
            >
            <div aria-hidden="true" className="mx-auto h-5 w-full cursor-grab pt-2 active:cursor-grabbing sm:hidden">
              <div className="mx-auto h-[5px] w-9 rounded-full bg-[color-mix(in_srgb,var(--ink-500)_45%,transparent)]" />
            </div>
            <header className="flex items-start gap-3 border-b border-[var(--line)] px-5 pb-3 pt-1 sm:pt-5">
              <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-[var(--r-sm)] bg-[var(--surface-50)] text-[var(--brand-500)]">
                <GaugeIcon className="h-[18px] w-[18px]" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 id={titleId} className="text-base font-semibold tracking-tight">
                  How this page loaded
                </h2>
                <p id={descId} className="text-[13px] leading-snug text-[var(--ink-500)]">
                  Measured live by your browser. Nothing here is estimated, and nothing is sent anywhere.
                </p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={close}
                // A tap on the X closes; it must not start a sheet drag.
                onPointerDown={(e) => e.stopPropagation()}
                aria-label="Close"
                className="material-trim -mr-1 grid h-11 w-11 shrink-0 place-items-center rounded-[var(--r-sm)] text-[var(--ink-500)] hover:text-[var(--ink-900)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-500)]"
              >
                <svg {...ICON} className="h-[18px] w-[18px]">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </header>
            </div>

            <div className="cmd-scroll flex-1 overflow-y-auto overscroll-contain px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
              <section aria-labelledby={`${titleId}-visit`}>
                <h3 id={`${titleId}-visit`} className="text-[17px] font-semibold tracking-[-0.01em] text-[var(--ink-900)]">
                  Your visit
                </h3>
                {m ? (
                  <>
                    <dl className="mt-2 grid grid-cols-2 gap-2">
                      <Stat label="First byte" value={fmtMs(m.ttfb)} note="server answered" />
                      <Stat label="Page ready" value={fmtMs(m.domReady)} note="HTML parsed" />
                      <Stat label="Fully loaded" value={m.loaded ? fmtMs(m.loaded) : "loading…"} note="all files in" />
                      <Stat
                        label="Largest paint"
                        value={m.lcpSupported ? fmtMs(m.lcp) : "n/a"}
                        note={m.lcpSupported ? "main content shown" : "your browser doesn't report this"}
                      />
                    </dl>

                    <div className="mt-4">
                      {m.sizesSupported ? (
                        <>
                          <p className="text-sm text-[var(--ink-900)]">
                            <span className="font-semibold tabular-nums">{fmtBytes(m.transferred)}</span> downloaded for{" "}
                            <span className="tabular-nums">{fmtBytes(m.size)}</span> of page.{" "}
                            <span className="tabular-nums">{m.cached}</span> of <span className="tabular-nums">{m.files}</span> files came
                            from your browser&apos;s cache.
                          </p>
                          <div
                            className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--surface-50)] ring-1 ring-inset ring-[var(--line)]"
                            role="img"
                            aria-label={`${Math.round(networkShare * 100)} percent of the page's bytes came over the network`}
                          >
                            <div className="h-full rounded-full bg-[var(--brand-500)]" style={{ width: `${networkShare * 100}%` }} />
                          </div>
                          <p className="mt-1 text-[11px] text-[var(--ink-500)]">
                            Filled part: bytes over the network (compressed). The rest was cached or saved by compression.
                          </p>
                        </>
                      ) : (
                        <p className="text-sm text-[var(--ink-500)]">
                          Your browser counted {m.files} files but doesn&apos;t share their sizes, so page weight isn&apos;t shown.
                        </p>
                      )}
                    </div>

                    {m.sizesSupported && (
                      <table className="mt-3 w-full text-left text-[13px]">
                        <caption className="sr-only">Files by type</caption>
                        <thead>
                          <tr className="text-[12px] text-[var(--ink-500)]">
                            <th scope="col" className="py-1 font-medium">Type</th>
                            <th scope="col" className="py-1 text-right font-medium">Files</th>
                            <th scope="col" className="py-1 text-right font-medium">Cached</th>
                            <th scope="col" className="py-1 text-right font-medium">Downloaded</th>
                          </tr>
                        </thead>
                        <tbody className="tabular-nums">
                          {GROUP_ORDER.filter((g) => m.groups[g].files > 0).map((g) => (
                            <tr key={g} className="border-t border-[var(--line)]">
                              <th scope="row" className="py-1.5 font-medium text-[var(--ink-900)]">{g}</th>
                              <td className="py-1.5 text-right text-[var(--ink-700)]">{m.groups[g].files}</td>
                              <td className="py-1.5 text-right text-[var(--ink-700)]">{m.groups[g].cached}</td>
                              <td className="py-1.5 text-right text-[var(--ink-700)]">
                                {fmtBytes(m.groups[g].transferred)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}

                    {(m.hidden > 0 || onDifferentPage) && (
                      <ul className="mt-2 space-y-1 text-[11px] leading-snug text-[var(--ink-500)]">
                        {m.hidden > 0 && (
                          <li>
                            {m.hidden} file{m.hidden === 1 ? "" : "s"} from other sites (such as embedded video or analytics) don&apos;t
                            share sizes with the browser, so they aren&apos;t counted.
                          </li>
                        )}
                        {onDifferentPage && (
                          <li>
                            Timings are from the first page you opened ({m.navPath}). Pages after that load inside the app, so
                            reload to measure this one on its own.
                          </li>
                        )}
                      </ul>
                    )}
                  </>
                ) : (
                  <p className="mt-2 text-sm text-[var(--ink-500)]">Your browser doesn&apos;t expose loading timings.</p>
                )}
              </section>

              <section aria-labelledby={`${titleId}-built`} className="mt-6">
                <h3 id={`${titleId}-built`} className="text-[17px] font-semibold tracking-[-0.01em] text-[var(--ink-900)]">
                  How it&apos;s built
                </h3>
                <p className="mb-3 mt-1 text-[13px] leading-snug text-[var(--ink-500)]">
                  No server or database. Data is fetched on a schedule, baked into static files, and served from a CDN.
                </p>
                <Pipeline steps={steps} />
                {runs &&
                  [runs.scholar, runs.github, runs.deploy].some((r) => r === "unavailable") && (
                    <p className="mt-3 text-[11px] leading-snug text-[var(--ink-500)]">
                      GitHub didn&apos;t return live run times just now (it limits how often a browser can ask), so dates come from
                      the data files.
                    </p>
                  )}
                <a
                  href={`https://github.com/${REPO}/actions`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex min-h-11 items-center gap-1.5 rounded-[var(--r-sm)] text-sm font-medium text-[var(--brand-500)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-500)]"
                >
                  See the build history on GitHub
                  <svg {...ICON} className="h-4 w-4">
                    <path d="M7 17 17 7M8 7h9v9" />
                  </svg>
                </a>
              </section>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
