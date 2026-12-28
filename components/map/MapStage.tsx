"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { SkillMapData } from "@/lib/skill-map";
import css from "./map.module.css";

/**
 * The drawing: skills down both sides, work in the middle, one curve for each
 * sentence on the site that ties the two together. It adds nothing the panel
 * beside it doesn't say in words, so it is hidden from screen readers and
 * takes no keyboard focus.
 */

export type Focus = { kind: "skill" | "work"; id: string } | null;

export type StageState = {
  /** Changes with every new match, so the drawing plays again. */
  run: string;
  /** Lit skills, in the order they light up. */
  lit: string[];
  /** Skills that are near something asked for, or asked for but only on the résumé. */
  close: string[];
  /** Work that lights up, with how many of the lit skills it shows. */
  work: Map<string, number>;
  /** In skill overlaps, the work that uses every chosen skill. */
  full?: Set<string>;
};

type Props = {
  data: SkillMapData;
  state: StageState;
  focus: Focus;
  onHover: (focus: Focus) => void;
  onPick: (focus: NonNullable<Focus>) => void;
  reducedMotion: boolean;
};

type Dot = { id: string; label: string; left: boolean; x: number; y: number; listed: boolean };
type Head = { id: string; label: string; left: boolean; x: number; y: number };

const ease = (t: number) => 1 - Math.pow(1 - t, 3);

function layout(data: SkillMapData, w: number, h: number) {
  const top = 16;
  const bottom = 12;
  const sides = (["left", "right"] as const).map((side) => {
    const groups = data.groups.filter((g) => g.side === side);
    return { side, groups: groups.map((g) => ({ ...g, skills: data.skills.filter((s) => s.group === g.id) })) };
  });
  const units = (head: number) => Math.max(...sides.map((s) => s.groups.reduce((n, g) => n + g.skills.length + head, 0)));
  const heads = (h - top - bottom) / units(1.7) >= 14.2;
  const headUnits = heads ? 1.7 : 0.8;
  const row = (h - top - bottom) / units(headUnits);
  const font = Math.max(10.5, Math.min(13.5, row * 0.76));
  const labelW = Math.min(font * 13.6, w * 0.2);
  const bulge = Math.min(120, w * 0.09);
  const dots: Dot[] = [];
  const marks: Head[] = [];
  for (const { side, groups } of sides) {
    const left = side === "left";
    const mine = groups.reduce((n, g) => n + g.skills.length + headUnits, 0);
    let y = top + ((h - top - bottom) - mine * row) / 2;
    const at = (yy: number) => {
      const t = (yy - h / 2) / (h / 2);
      const x = labelW + bulge * (1 - Math.sqrt(Math.max(0, 1 - 0.94 * t * t)));
      return left ? x : w - x;
    };
    for (const g of groups) {
      if (heads) marks.push({ id: g.id, label: g.label, left, x: at(y + row * 1.05), y: y + row * 1.12 });
      y += headUnits * row;
      for (const s of g.skills) {
        const cy = y + row / 2;
        dots.push({ id: s.id, label: s.label, left, x: at(cy), y: cy, listed: !!s.listed });
        y += row;
      }
    }
  }
  const n = data.work.length;
  const gap = Math.min(42, (h * 0.93) / n);
  const pillH = Math.min(28, gap * 0.76);
  const pillW = Math.min(212, Math.max(168, w * 0.2));
  return { dots, marks, row, font, gap, pillH, pillW, pillFont: Math.min(13, pillH * 0.52), first: h / 2 - ((n - 1) * gap) / 2 };
}

function curve(x1: number, y1: number, x2: number, y2: number) {
  const dx = (x2 - x1) * 0.52;
  return `M${x1.toFixed(1)} ${y1.toFixed(1)}C${(x1 + dx).toFixed(1)} ${y1.toFixed(1)} ${(x2 - dx).toFixed(1)} ${y2.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

export default function MapStage({ data, state, focus, onHover, onPick, reducedMotion }: Props) {
  const box = useRef<HTMLDivElement | null>(null);
  const svg = useRef<SVGSVGElement | null>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const ys = useRef<Map<string, number>>(new Map());

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const read = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    read();
    const watch = new ResizeObserver(read);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const plan = useMemo(() => (size && size.w > 0 && size.h > 0 ? layout(data, size.w, size.h) : null), [data, size]);
  const dotOf = useMemo(() => new Map(plan?.dots.map((d) => [d.id, d]) ?? []), [plan]);

  // Work that lights up moves to the middle rows, strongest first and working
  // outwards; everything else keeps its usual order around it.
  const order = useMemo(() => {
    const ids = data.work.map((w) => w.id);
    if (!state.work.size) return ids;
    const score = (id: string) => (state.full?.has(id) ? 1000 : 0) + (state.work.get(id) ?? 0);
    const ranked = [...ids].sort((a, b) => score(b) - score(a) || ids.indexOf(a) - ids.indexOf(b));
    const mid = Math.floor(ids.length / 2);
    const out: string[] = new Array(ids.length);
    ranked.forEach((id, i) => {
      const step = Math.ceil(i / 2);
      out[i % 2 ? mid - step : mid + step] = id;
    });
    return out;
  }, [data, state.work, state.full]);

  const litIndex = useMemo(() => new Map(state.lit.map((id, i) => [id, i])), [state.lit]);
  const closeSet = useMemo(() => new Set(state.close), [state.close]);
  const active = state.lit.length > 0 || state.close.length > 0;
  const step = Math.min(45, 700 / Math.max(1, state.lit.length));

  // Rows glide to their new places and the lit curves follow them. The faint
  // ones jump straight there: nobody sees it, and it halves the work.
  useLayoutEffect(() => {
    const root = svg.current;
    if (!root || !plan || !size) return;
    const target = new Map(order.map((id, i) => [id, plan.first + i * plan.gap]));
    const from = new Map(target);
    let moves = false;
    for (const [id, y] of target) {
      const now = ys.current.get(id);
      if (now !== undefined && Math.abs(now - y) > 0.5) {
        from.set(id, now);
        moves = true;
      }
    }
    const faint = [...root.querySelectorAll<SVGPathElement>("path[data-faint]")];
    const paths = [...root.querySelectorAll<SVGPathElement>("path[data-skill]:not([data-faint])")];
    const pills = [...root.querySelectorAll<SVGGElement>("g[data-work]")];
    const cx = size.w / 2;
    const place = (p: SVGPathElement, y: number) => {
      const d = dotOf.get(p.dataset.skill!)!;
      p.setAttribute("d", curve(d.x, d.y, cx + ((d.left ? -1 : 1) * plan.pillW) / 2, y));
    };
    for (const p of faint) place(p, target.get(p.dataset.to!)!);
    const draw = (t: number) => {
      const k = ease(t);
      for (const [id, y] of target) ys.current.set(id, from.get(id)! + (y - from.get(id)!) * k);
      for (const g of pills) g.setAttribute("transform", `translate(${cx} ${ys.current.get(g.dataset.work!)!.toFixed(1)})`);
      for (const p of paths) place(p, ys.current.get(p.dataset.to!)!);
    };
    if (!moves || reducedMotion) {
      draw(1);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      // A slow frame can carry a time from before `start`, so clamp both ends.
      const t = Math.max(0, Math.min(1, (now - start) / 720));
      draw(t);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    draw(0);
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [plan, size, order, dotOf, reducedMotion, state.run]);

  const near = useMemo(() => {
    if (!focus) return null;
    const ids = new Set<string>([focus.id]);
    for (const e of data.edges) {
      if (focus.kind === "skill" && e.skill === focus.id) ids.add(e.work);
      if (focus.kind === "work" && e.work === focus.id) ids.add(e.skill);
    }
    return ids;
  }, [focus, data.edges]);

  // A pointer leaving the drawing clears the highlight.
  useEffect(() => () => onHover(null), [onHover]);

  const most = Math.max(1, ...state.work.values());

  return (
    <div ref={box} className={css.stage} aria-hidden="true" onPointerLeave={() => onHover(null)}>
      {plan && size && (
        <svg
          ref={svg}
          width={size.w}
          height={size.h}
          viewBox={`0 0 ${size.w} ${size.h}`}
          className={`${css.svg} ${active ? css.svgActive : ""} ${focus ? css.svgFocus : ""}`}
        >
          <g fill="none">
            {data.edges.map((e, i) => {
              const hot = focus && (focus.kind === "skill" ? e.skill === focus.id : e.work === focus.id);
              return (
                <path key={`${e.skill}-${e.work}`} data-faint="" data-skill={e.skill} data-to={e.work} pathLength={1} className={`${css.edge} ${hot ? css.edgeHot : ""}`} style={{ animationDelay: `${(i % 23) * 22}ms` }} />
              );
            })}
          </g>
          <g fill="none" key={state.run}>
            {data.edges
              .filter((e) => litIndex.has(e.skill))
              .map((e) => {
                const hot = !focus || (focus.kind === "skill" ? e.skill === focus.id : e.work === focus.id);
                const part = state.full && !state.full.has(e.work);
                const delay = `${litIndex.get(e.skill)! * step}ms`;
                const id = `${e.skill}-${e.work}`;
                return (
                  <g key={id} className={`${hot ? "" : css.litCold} ${part ? css.litPart : ""}`}>
                    <path data-skill={e.skill} data-to={e.work} pathLength={1} className={css.lit} style={{ animationDelay: delay }} />
                    <path data-skill={e.skill} data-to={e.work} pathLength={1} className={css.pulse} style={{ animationDelay: `calc(${delay} + 420ms)` }} />
                  </g>
                );
              })}
          </g>

          {plan.marks.map((m) => (
            <text key={m.id} x={m.x + (m.left ? -10 : 10)} y={m.y} textAnchor={m.left ? "end" : "start"} className={css.groupLabel} style={{ fontSize: Math.max(10, plan.font * 0.86) }}>
              {m.label}
            </text>
          ))}

          {plan.dots.map((d) => {
            const isLit = litIndex.has(d.id);
            const isClose = !isLit && closeSet.has(d.id);
            const isHot = near?.has(d.id);
            return (
              <g
                key={d.id}
                className={`${css.dot} ${isLit ? css.dotLit : ""} ${isClose ? css.dotClose : ""} ${d.listed ? css.dotListed : ""} ${isHot ? css.dotHot : ""} ${focus && !isHot ? css.dotCold : ""}`}
                onPointerEnter={() => onHover({ kind: "skill", id: d.id })}
                onClick={() => onPick({ kind: "skill", id: d.id })}
              >
                <rect x={d.left ? 0 : d.x - 12} y={d.y - plan.row / 2} width={d.left ? d.x + 12 : size.w - d.x + 12} height={plan.row} fill="transparent" />
                <circle cx={d.x} cy={d.y} r={isLit || isClose ? 4.2 : 2.8} />
                <text x={d.x + (d.left ? -10 : 10)} y={d.y} dy="0.34em" textAnchor={d.left ? "end" : "start"} style={{ fontSize: plan.font }}>
                  {d.label}
                </text>
              </g>
            );
          })}

          {data.work.map((w) => {
            const count = state.work.get(w.id) ?? 0;
            const on = count > 0;
            const isHot = near?.has(w.id);
            const { pillW, pillH, pillFont } = plan;
            return (
              <g
                key={w.id}
                data-work={w.id}
                className={`${css.pill} ${on ? css.pillOn : ""} ${state.full?.has(w.id) ? css.pillFull : ""} ${isHot ? css.pillHot : ""} ${focus && !isHot ? css.pillCold : ""}`}
                onPointerEnter={() => onHover({ kind: "work", id: w.id })}
                onClick={() => onPick({ kind: "work", id: w.id })}
              >
                <rect className={css.pillBack} x={-pillW / 2} y={-pillH / 2} width={pillW} height={pillH} rx={pillH / 2} />
                <clipPath id={`map-clip-${w.id}`}>
                  <rect x={-pillW / 2} y={-pillH / 2} width={pillW} height={pillH} rx={pillH / 2} />
                </clipPath>
                <rect className={css.pillFill} clipPath={`url(#map-clip-${w.id})`} x={-pillW / 2} y={-pillH / 2} width={pillW} height={pillH} style={{ transform: `scaleX(${on ? count / most : 0})` }} />
                <rect className={css.pillLine} x={-pillW / 2} y={-pillH / 2} width={pillW} height={pillH} rx={pillH / 2} />
                <text x={on ? -8 : 0} dy="0.34em" textAnchor="middle" style={{ fontSize: pillFont }}>
                  {w.short}
                </text>
                {on && (
                  <text className={css.pillCount} x={pillW / 2 - 11} dy="0.34em" textAnchor="end" style={{ fontSize: pillFont }}>
                    {count}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}
