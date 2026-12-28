"use client";

import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";
import { MapIcon } from "@/components/ui/icons";
import type { SkillMapData } from "@/lib/skill-map";

type MapView = ComponentType<{ data: SkillMapData; onClose: () => void; start?: string[] }>;

const OPEN_EVENT = "skill-map:open";
const STATE_EVENT = "skill-map:state";

let loading: Promise<[MapView, SkillMapData]> | null = null;

/** Fetches the view and its data once, the first time someone reaches for it. */
function load() {
  loading ??= Promise.all([
    import("./SkillMap").then((m) => m.default),
    fetch("/skill-map.json").then((r) => {
      if (!r.ok) throw new Error(`skill-map.json: ${r.status}`);
      return r.json() as Promise<SkillMapData>;
    }),
  ]).catch((error) => {
    loading = null;
    throw error;
  });
  return loading;
}

/** Header button. Pointing at it or tabbing to it starts the download. */
export function MapButton() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onState = (e: Event) => setOpen((e as CustomEvent<boolean>).detail);
    window.addEventListener(STATE_EVENT, onState);
    return () => window.removeEventListener(STATE_EVENT, onState);
  }, []);
  const warm = () => void load().catch(() => {});
  return (
    <button
      type="button"
      onPointerEnter={warm}
      onFocus={warm}
      onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}
      aria-label="Map: match a job to my work"
      title="Map: match a job to my work"
      aria-haspopup="dialog"
      aria-expanded={open}
      className="nav-pill material-trim text-vibrant inline-flex h-11 w-11 items-center justify-center rounded-[var(--r-sm)] text-[var(--ink-700)] transition-colors hover:text-[var(--ink-900)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-500)]"
    >
      <MapIcon className="h-5 w-5" />
    </button>
  );
}

/** Reads #map and #map=docker,pytorch, so a view can be shared as a link. */
function fromHash(): string[] | null {
  const m = /^#map(?:=([\w,-]*))?$/.exec(window.location.hash);
  return m ? (m[1] ?? "").split(",").filter(Boolean) : null;
}

/** Mount once. Draws nothing until the Map is opened. */
export default function SkillMapHost() {
  const [view, setView] = useState<{ Map: MapView; data: SkillMapData; start: string[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const returnTo = useRef<HTMLElement | null>(null);

  const show = useCallback(async (start: string[]) => {
    returnTo.current = document.activeElement as HTMLElement | null;
    try {
      const [Map, data] = await load();
      const known = new Set(data.edges.map((e) => e.skill));
      setFailed(false);
      setView({ Map, data, start: start.filter((id) => known.has(id)) });
    } catch {
      setFailed(true);
      window.setTimeout(() => setFailed(false), 5000);
    }
  }, []);

  const close = useCallback(() => {
    setView(null);
    if (fromHash()) window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    // Once the page behind is back in reach.
    window.setTimeout(() => returnTo.current?.focus({ preventScroll: true }), 0);
  }, []);

  useEffect(() => {
    const onOpen = () => void show([]);
    const onHash = () => {
      const start = fromHash();
      if (start) void show(start);
    };
    onHash();
    window.addEventListener(OPEN_EVENT, onOpen);
    window.addEventListener("hashchange", onHash);
    return () => {
      window.removeEventListener(OPEN_EVENT, onOpen);
      window.removeEventListener("hashchange", onHash);
    };
  }, [show]);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent(STATE_EVENT, { detail: !!view }));
  }, [view]);

  return (
    <>
      {view && <view.Map key={view.start.join()} data={view.data} start={view.start} onClose={close} />}
      <p
        role="status"
        className={
          failed
            ? "material-surface fixed bottom-6 left-1/2 z-[109] -translate-x-1/2 rounded-full px-5 py-3 text-sm text-[var(--ink-900)] shadow-[var(--shadow-lg)]"
            : "sr-only"
        }
      >
        {failed ? "The Map didn't load. Check your connection and try again." : ""}
      </p>
    </>
  );
}
