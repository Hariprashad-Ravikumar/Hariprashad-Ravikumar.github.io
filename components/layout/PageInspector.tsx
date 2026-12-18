"use client";

import { lockScroll } from "@/lib/scroll-lock";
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

type InitStat = { n: number; hits: number; transfer: number };

type Measurement = {
  navPath: string;
  protocol: string | null;
  // Navigation Timing (ms)
  dns: number | null;
  tcp: number | null;
  tls: number | null;
  ttfb: number | null;
  download: number | null;
  dcl: number | null;
  load: number | null;
  // Paint / Web Vitals
  fcp: number | null;
  lcp: number | null;
  cls: number | null;
  lcpSupported: boolean;
  clsSupported: boolean;
  // Resource Timing
  sizesSupported: boolean;
  requests: number;
  hits: number; // transferSize 0 with a body: served from memory/disk cache
  opaque: number; // cross-origin entries with no Timing-Allow-Origin (sizes zeroed)
  transfer: number; // sum transferSize (wire bytes incl. headers)
  encoded: number; // sum encodedBodySize (compressed body)
  decoded: number; // sum decodedBodySize
  byType: [string, InitStat][];
};

function measure(): Measurement | null {
  if (typeof performance === "undefined" || !performance.getEntriesByType) return null;
  const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  const resources = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
  const origin = window.location.origin;
  const sizesSupported = !!nav && "transferSize" in nav;

  const byType = new Map<string, InitStat>();
  let requests = 0;
  let hits = 0;
  let opaque = 0;
  let transfer = 0;
  let encoded = 0;
  let decoded = 0;

  const count = (e: PerformanceResourceTiming) => {
    // Nothing reported: a cross-origin response without Timing-Allow-Origin
    // (sizes zeroed by the browser) or a body-less request (HEAD, aborted).
    if (e.decodedBodySize === 0 && e.transferSize === 0) {
      if (!e.name.startsWith(origin)) opaque += 1;
      return;
    }
    const type = e.initiatorType || "other";
    const st = byType.get(type) ?? { n: 0, hits: 0, transfer: 0 };
    st.n += 1;
    requests += 1;
    if (e.transferSize === 0 && e.decodedBodySize > 0) {
      st.hits += 1;
      hits += 1;
    }
    st.transfer += e.transferSize;
    transfer += e.transferSize;
    encoded += e.encodedBodySize;
    decoded += e.decodedBodySize;
    byType.set(type, st);
  };
  if (nav) count(nav);
  resources.forEach(count);

  const d = (a: number | undefined, b: number | undefined) =>
    typeof a === "number" && typeof b === "number" && a > 0 && b >= a ? b - a : null;
  const at = (v: number | undefined) => (typeof v === "number" && v > 0 ? v : null);

  let navPath = window.location.pathname;
  try {
    if (nav) navPath = new URL(nav.name).pathname;
  } catch {
    /* keep the current path */
  }
  const fcpEntry = performance.getEntriesByName("first-contentful-paint")[0];

  return {
    navPath,
    protocol: nav?.nextHopProtocol || null,
    dns: nav ? d(nav.domainLookupStart, nav.domainLookupEnd) ?? (nav.domainLookupStart > 0 ? 0 : null) : null,
    tcp: nav ? d(nav.connectStart, nav.connectEnd) ?? (nav.connectStart > 0 ? 0 : null) : null,
    tls: nav && nav.secureConnectionStart > 0 ? d(nav.secureConnectionStart, nav.connectEnd) : null,
    ttfb: nav ? at(nav.responseStart - nav.startTime) : null,
    download: nav ? d(nav.responseStart, nav.responseEnd) : null,
    dcl: nav ? at(nav.domContentLoadedEventEnd) : null,
    load: nav ? at(nav.loadEventEnd) : null,
    fcp: fcpEntry ? fcpEntry.startTime : null,
    lcp: lcpValue,
    cls: clsSupported ? clsValue : null,
    lcpSupported,
    clsSupported,
    sizesSupported,
    requests,
    hits,
    opaque,
    transfer,
    encoded,
    decoded,
    byType: [...byType.entries()].sort((x, y) => y[1].transfer - x[1].transfer),
  };
}

// LCP and layout shifts have to be observed; buffered entries cover what
// happened before the panel opened. Unsupported browsers (Safari) report n/a.
let lcpValue: number | null = null;
let lcpSupported = false;
let clsValue = 0;
let clsSupported = false;
let observersStarted = false;
function startObservers() {
  if (observersStarted || typeof PerformanceObserver === "undefined") return;
  observersStarted = true;
  const types = PerformanceObserver.supportedEntryTypes || [];
  lcpSupported = types.includes("largest-contentful-paint");
  clsSupported = types.includes("layout-shift");
  try {
    if (lcpSupported)
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const last = entries[entries.length - 1];
        if (last) lcpValue = last.startTime;
      }).observe({ type: "largest-contentful-paint", buffered: true });
    if (clsSupported)
      new PerformanceObserver((list) => {
        for (const e of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
          if (!e.hadRecentInput) clsValue += e.value;
        }
      }).observe({ type: "layout-shift", buffered: true });
  } catch {
    /* leave whatever was set up */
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

function fmtStamp(iso: string | null | undefined) {
  if (!iso) return null;
  const t = new Date(iso);
  if (Number.isNaN(t.getTime())) return null;
  return t.toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false });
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
      <dt className="font-mono text-[12px] text-[var(--ink-500)]">{label}</dt>
      <dd className="mt-0.5 font-mono text-[20px] font-semibold tabular-nums text-[var(--ink-900)]">{value}</dd>
    </div>
  );
}

/** Key/value rows: label left, monospaced value right. */
function KV({ rows }: { rows: [string, string | null][] }) {
  return (
    <dl className="font-mono text-[13px]">
      {rows.map(([k, v]) => (
        <div key={k} className="flex items-baseline justify-between gap-4 border-t border-[var(--line)] py-1.5 first:border-t-0">
          <dt className="text-[var(--ink-500)]">{k}</dt>
          <dd className="text-right tabular-nums text-[var(--ink-900)]">{v ?? "n/a"}</dd>
        </div>
      ))}
    </dl>
  );
}

type Step = { title: string; value: string | null; note?: string | null };

/** CI/CD stages, top to bottom, each with its real timestamp. */
function Pipeline({ steps }: { steps: Step[] }) {
  return (
    <ol className="relative font-mono text-[13px]">
      {steps.map((s, i) => (
        <li key={s.title} className="relative flex items-baseline gap-3 py-1.5">
          {i < steps.length - 1 && (
            <span aria-hidden="true" className="absolute left-[3.5px] top-[16px] h-full w-px bg-[var(--line)]" />
          )}
          <span aria-hidden="true" className="relative top-[-1px] h-2 w-2 shrink-0 rounded-full bg-[var(--brand-500)]" />
          <span className="flex-1 text-[var(--ink-900)]">{s.title}</span>
          <span className="text-right tabular-nums text-[var(--ink-500)]">
            {s.value ?? "n/a"}
            {s.note ? <span className="block text-[11px]">{s.note}</span> : null}
          </span>
        </li>
      ))}
    </ol>
  );
}

const H3 = "mt-6 mb-1 text-[13px] font-semibold text-[var(--ink-500)]";

// ---------- the panel -------------------------------------------------------

const OPEN_EVENT = "page-inspector:open";

export function PageInspectorButton() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    startObservers();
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
    returnFocusRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    window.addEventListener(OPEN_EVENT, show);
    return () => window.removeEventListener(OPEN_EVENT, show);
  }, [show]);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("page-inspector:state", { detail: open }));
    if (!open) return;

    // Read the browser's numbers now, and again once the page finishes loading.
    const read = () => setM(measure());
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
    const unlock = lockScroll();
    return () => {
      ctrl.abort();
      window.clearTimeout(again);
      window.clearTimeout(focus);
      window.removeEventListener("load", read);
      unlock();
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

  const when = (iso: string | null | undefined) => {
    const st = fmtStamp(iso);
    const ago = fmtAgo(iso);
    return st ? `${st} · ${ago}` : null;
  };
  const runValue = (run: Run | undefined, fallbackDay: string | null): Pick<Step, "value" | "note"> => {
    if (run && run !== "unavailable") return { value: when(run.finished), note: run.ok ? null : "conclusion: failure" };
    return { value: fmtDay(fallbackDay), note: runs ? "API rate-limited; data-file date" : null };
  };

  const deployRun = runs?.deploy && runs.deploy !== "unavailable" ? runs.deploy : null;
  const steps: Step[] = [
    { title: "scholar.yml", ...runValue(runs?.scholar, build.scholarUpdated) },
    { title: "github-contributions.yml", ...runValue(runs?.github, build.githubUpdated) },
    { title: "next build (export)", value: when(build.builtAt) },
    { title: "deploy.yml → Pages", value: when(deployRun?.finished ?? edge?.lastModified ?? null) },
    {
      title: "CDN (Fastly)",
      value:
        edge?.status === "ok"
          ? [edge.pop, edge.cache, typeof edge.age === "number" ? `age ${edge.age}s` : null].filter(Boolean).join(" · ") ||
            null
          : null,
      note: edge?.lastModified ? `last-modified ${fmtStamp(edge.lastModified)}` : null,
    },
  ];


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
                <h2 id={titleId} className="text-[19px] font-semibold tracking-[-0.02em]">
                  How this page loaded
                </h2>
                <p id={descId} className="font-mono text-[12px] text-[var(--ink-500)]">
                  Navigation + Resource Timing API · client-side only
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
                    <Stat label="TTFB" value={fmtMs(m.ttfb)} />
                    <Stat label="FCP" value={fmtMs(m.fcp)} />
                    <Stat label="LCP" value={m.lcpSupported ? fmtMs(m.lcp) : "n/a"} />
                    <Stat label="CLS" value={m.cls === null ? "n/a" : m.cls.toFixed(3)} />
                  </dl>

                  <h3 className={H3}>Navigation{m.navPath !== window.location.pathname ? ` (${m.navPath})` : ""}</h3>
                  <KV
                    rows={[
                      ["DNS lookup", m.dns === null ? null : fmtMs(m.dns)],
                      ["TCP connect", m.tcp === null ? null : fmtMs(m.tcp)],
                      ["TLS handshake", m.tls === null ? null : fmtMs(m.tls)],
                      ["Content download", m.download === null ? null : fmtMs(m.download)],
                      ["DOMContentLoaded", m.dcl === null ? null : fmtMs(m.dcl)],
                      ["load event", m.load === null ? "pending" : fmtMs(m.load)],
                      ["nextHopProtocol", m.protocol],
                    ]}
                  />

                  <h3 className={H3}>Resources</h3>
                  {m.sizesSupported ? (
                    <>
                      <KV
                        rows={[
                          ["requests", `${m.requests} (${m.hits} cache hits)`],
                          ["transferSize", fmtBytes(m.transfer)],
                          ["encodedBodySize", fmtBytes(m.encoded)],
                          ["decodedBodySize", fmtBytes(m.decoded)],
                        ]}
                      />
                      <table className="mt-2 w-full font-mono text-[13px]">
                        <caption className="sr-only">Requests by initiatorType</caption>
                        <thead>
                          <tr className="text-[11px] text-[var(--ink-500)]">
                            <th scope="col" className="pb-1 text-left font-normal">initiatorType</th>
                            <th scope="col" className="pb-1 text-right font-normal">n</th>
                            <th scope="col" className="pb-1 text-right font-normal">hit</th>
                            <th scope="col" className="pb-1 text-right font-normal">transfer</th>
                          </tr>
                        </thead>
                        <tbody className="tabular-nums">
                          {m.byType.map(([type, st]) => (
                            <tr key={type} className="border-t border-[var(--line)]">
                              <th scope="row" className="py-1.5 text-left font-normal text-[var(--ink-900)]">{type}</th>
                              <td className="py-1.5 text-right text-[var(--ink-700)]">{st.n}</td>
                              <td className="py-1.5 text-right text-[var(--ink-700)]">{st.hits}</td>
                              <td className="py-1.5 text-right text-[var(--ink-900)]">{fmtBytes(st.transfer)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {m.opaque > 0 && (
                        <p className="mt-1.5 font-mono text-[11px] text-[var(--ink-500)]">
                          +{m.opaque} cross-origin without Timing-Allow-Origin (excluded)
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="font-mono text-[12px] text-[var(--ink-500)]">transferSize not exposed by this browser</p>
                  )}
                </>
              ) : (
                <p className="font-mono text-[12px] text-[var(--ink-500)]">Performance API unavailable</p>
              )}

              <h3 className={H3}>Pipeline</h3>
              <Pipeline steps={steps} />
              <a
                href={`https://github.com/${REPO}/actions`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex min-h-11 items-center gap-1 text-[15px] text-[var(--brand-500)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-500)]"
              >
                GitHub Actions runs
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
