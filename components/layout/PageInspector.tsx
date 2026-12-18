"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useDragControls, useReducedMotion, type PanInfo } from "framer-motion";
import type { BuildInfo } from "@/lib/build-info";
import { CloseIcon, GaugeIcon } from "@/components/ui/icons";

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

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[var(--r-sm)] bg-[var(--surface-50)] px-3.5 py-3">
      <dt className="text-[12px] text-[var(--ink-500)]">{label}</dt>
      <dd className="mt-0.5 text-[22px] font-semibold tracking-[-0.02em] tabular-nums text-[var(--ink-900)]">{value}</dd>
    </div>
  );
}

type Step = { title: string; value: string | null; note?: string | null };

/** A short vertical line of dots: each stage, with its real time on the right. */
function Pipeline({ steps }: { steps: Step[] }) {
  return (
    <ol className="relative">
      {steps.map((s, i) => (
        <li key={s.title} className="relative flex items-baseline gap-3 py-2">
          {i < steps.length - 1 && (
            <span aria-hidden="true" className="absolute left-[3.5px] top-[18px] h-full w-px bg-[var(--line)]" />
          )}
          <span aria-hidden="true" className="relative top-[-1px] h-2 w-2 shrink-0 rounded-full bg-[var(--brand-500)]" />
          <span className="flex-1 text-[15px] text-[var(--ink-900)]">{s.title}</span>
          <span className="text-right text-[15px] tabular-nums text-[var(--ink-500)]">
            {s.value ?? "–"}
            {s.note ? <span className="block text-[12px]">{s.note}</span> : null}
          </span>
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
      className="nav-pill material-trim text-vibrant inline-flex h-11 w-11 items-center justify-center rounded-[var(--r-sm)] text-[var(--ink-700)] transition-colors hover:text-[var(--ink-900)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-500)]"
    >
      <GaugeIcon className="h-5 w-5" />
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

  const runValue = (run: Run | undefined, fallbackDay: string | null): Pick<Step, "value" | "note"> => {
    if (run && run !== "unavailable") {
      return { value: fmtAgo(run.finished), note: run.ok ? null : "last run failed" };
    }
    return { value: fmtDay(fallbackDay), note: null };
  };

  const deployRun = runs?.deploy && runs.deploy !== "unavailable" ? runs.deploy : null;
  // The CDN's own Last-Modified is this page's publish time; the deploy run
  // is the fallback when the header isn't readable.
  const publishedAt = edge?.lastModified ?? deployRun?.finished ?? null;
  const edgeNote =
    edge?.status === "ok"
      ? [edge.pop, edge.cache ? `cache ${edge.cache.toLowerCase()}` : null].filter(Boolean).join(" · ") || null
      : null;
  const protocol = m?.protocol ? m.protocol.toUpperCase().replace("H2", "HTTP/2").replace("H3", "HTTP/3") : null;
  const steps: Step[] = [
    { title: "Scholar data", ...runValue(runs?.scholar, build.scholarUpdated) },
    { title: "GitHub data", ...runValue(runs?.github, build.githubUpdated) },
    { title: "Built", value: fmtAgo(build.builtAt) },
    { title: "Published", value: fmtAgo(publishedAt), note: edgeNote },
    { title: "Delivered", value: protocol },
  ];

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
            <header className="flex items-center gap-3 px-5 pb-2 pt-1 sm:pt-5">
              <div className="min-w-0 flex-1">
                <h2 id={titleId} className="text-[21px] font-semibold tracking-[-0.02em]">
                  This page
                </h2>
                <p id={descId} className="text-[13px] text-[var(--ink-500)]">
                  Measured by your browser.
                </p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={close}
                // A tap on the X closes; it must not start a sheet drag.
                onPointerDown={(e) => e.stopPropagation()}
                aria-label="Close"
                className="-mr-2 grid h-11 w-11 shrink-0 place-items-center rounded-full text-[var(--ink-500)] hover:bg-[color-mix(in_srgb,var(--ink-900)_6%,transparent)] hover:text-[var(--ink-900)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-500)]"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </header>
            </div>

            <div className="cmd-scroll flex-1 overflow-y-auto overscroll-contain px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-2">
              {m ? (
                <>
                  <dl className="grid grid-cols-2 gap-2">
                    <Stat label="First byte" value={fmtMs(m.ttfb)} />
                    <Stat label="Ready" value={fmtMs(m.domReady)} />
                    <Stat label="Loaded" value={m.loaded ? fmtMs(m.loaded) : "…"} />
                    <Stat label="Largest paint" value={m.lcpSupported ? fmtMs(m.lcp) : "n/a"} />
                  </dl>

                  {m.sizesSupported && (
                    <table className="mt-5 w-full text-left text-[15px]">
                      <caption className="sr-only">Files this page loaded</caption>
                      <thead>
                        <tr className="text-[12px] text-[var(--ink-500)]">
                          <th scope="col" className="pb-1 font-normal">
                            {fmtBytes(m.transferred)} · {m.files} files
                          </th>
                          <th scope="col" className="pb-1 text-right font-normal">Cached</th>
                          <th scope="col" className="pb-1 text-right font-normal">Size</th>
                        </tr>
                      </thead>
                      <tbody className="tabular-nums">
                        {GROUP_ORDER.filter((g) => m.groups[g].files > 0).map((g) => (
                          <tr key={g} className="border-t border-[var(--line)]">
                            <th scope="row" className="py-2 font-normal text-[var(--ink-900)]">
                              {g} <span className="text-[var(--ink-500)]">{m.groups[g].files}</span>
                            </th>
                            <td className="py-2 text-right text-[var(--ink-500)]">{m.groups[g].cached}</td>
                            <td className="py-2 text-right text-[var(--ink-700)]">{fmtBytes(m.groups[g].transferred)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}

                  {(m.hidden > 0 || onDifferentPage || !m.sizesSupported) && (
                    <p className="mt-2 text-[12px] text-[var(--ink-500)]">
                      {!m.sizesSupported ? "Sizes not shared by this browser. " : ""}
                      {m.hidden > 0 ? `${m.hidden} from other sites not counted. ` : ""}
                      {onDifferentPage ? `Timed on ${m.navPath}.` : ""}
                    </p>
                  )}
                </>
              ) : (
                <p className="text-[15px] text-[var(--ink-500)]">Timings not available in this browser.</p>
              )}

              <h3 className="mt-6 text-[13px] font-semibold text-[var(--ink-500)]">How it&apos;s built</h3>
              <div className="mt-1">
                <Pipeline steps={steps} />
              </div>
              <a
                href={`https://github.com/${REPO}/actions`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex min-h-11 items-center gap-1 text-[15px] text-[var(--brand-500)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-500)]"
              >
                Build history
                <svg {...ICON} className="h-3.5 w-3.5">
                  <path d="M7 17 17 7M8 7h9v9" />
                </svg>
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
