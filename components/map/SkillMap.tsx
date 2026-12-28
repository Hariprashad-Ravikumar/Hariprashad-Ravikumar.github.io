"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { CloseIcon, MapIcon, SearchIcon } from "@/components/ui/icons";
import { lockScroll } from "@/lib/scroll-lock";
import type { MapEdge, SkillMapData } from "@/lib/skill-map";
import { buildMatchers, matchPosting, overlap, type MatchResult, type Partly } from "@/lib/skill-match";
import MapStage, { type Focus, type StageState } from "./MapStage";
import { SAMPLES } from "./samples";
import css from "./map.module.css";

/**
 * The Map: a full-screen view of which work on this site shows which skill.
 * Job match reads a pasted posting in the browser and sends it nowhere.
 * Skill overlaps answers "which projects use both of these?".
 */

type Mode = "job" | "overlap";

type Props = {
  data: SkillMapData;
  onClose: () => void;
  /** Skills to open skill overlaps with, from a shared link. */
  start?: string[];
  /** Put in front of page links. Empty on the site itself. */
  linkBase?: string;
};

const PAIRS = [
  ["pytorch", "quantization"],
  ["docker", "llms"],
  ["gpu", "statistics"],
  ["python", "ci-cd"],
];

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** For browsers inside other apps, which often refuse the clipboard API. */
function copyBySelection(value: string, host: HTMLElement | null): boolean {
  const back = document.activeElement as HTMLElement | null;
  const box = document.createElement("textarea");
  box.value = value;
  box.style.cssText = "position:fixed;opacity:0";
  (host ?? document.body).append(box);
  box.select();
  const ok = document.execCommand("copy");
  box.remove();
  back?.focus({ preventScroll: true });
  return ok;
}

/** A quote cut from the middle of a sentence says so. */
function quoted(q: string): string {
  return `“${/^[a-zµ]/.test(q) ? "…" : ""}${q}${/[.!?)]$/.test(q) ? "" : "…"}”`;
}

/**
 * Opens the page with the sentence itself highlighted, in browsers that know
 * text fragments. Others open the page at the top.
 */
export function proofHref(edge: MapEdge, base = ""): string {
  if (!edge.quote) return `${base}${edge.page}`;
  const code = (s: string) => encodeURIComponent(s).replace(/-/g, "%2D");
  const words = edge.quote.split(" ");
  const part = words.length > 9 ? `${code(words.slice(0, 4).join(" "))},${code(words.slice(-4).join(" "))}` : code(edge.quote);
  return `${base}${edge.page}#:~:text=${part}`;
}

export default function SkillMap({ data, onClose, start, linkBase = "" }: Props) {
  const [mode, setMode] = useState<Mode>(start?.length ? "overlap" : "job");
  const [how, setHow] = useState(false);
  const [text, setText] = useState("");
  const [result, setResult] = useState<MatchResult | null>(null);
  const [run, setRun] = useState(0);
  const [showPosting, setShowPosting] = useState(false);
  const [chosen, setChosen] = useState<string[]>(start ?? []);
  const [filter, setFilter] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [detail, setDetail] = useState<Focus>(null);
  const [hover, setHoverNow] = useState<Focus>(null);
  // Right after a match the page has changed under a pointer that hasn't
  // moved. Wait for a real movement before treating that as hovering.
  const still = useRef(false);
  const setHover = useCallback((f: Focus) => {
    if (!f || !still.current) setHoverNow(f);
  }, []);
  const [tour, setTour] = useState<Focus>(null);
  const [copied, setCopied] = useState<"" | "summary" | "link" | "failed">("");
  const [wide, setWide] = useState(false);
  const [reduced, setReduced] = useState(false);

  const root = useRef<HTMLDivElement | null>(null);
  const panel = useRef<HTMLDivElement | null>(null);
  const closeButton = useRef<HTMLButtonElement | null>(null);
  const heading = useRef<HTMLHeadingElement | null>(null);
  const field = useRef<HTMLTextAreaElement | null>(null);
  const titleId = useId();
  const fieldId = useId();
  const noteId = useId();

  const matchers = useMemo(() => buildMatchers(data), [data]);
  const skill = useMemo(() => new Map(data.skills.map((s) => [s.id, s])), [data]);
  const work = useMemo(() => new Map(data.work.map((w) => [w.id, w])), [data]);
  const edgesOf = useMemo(() => {
    const m = new Map<string, MapEdge[]>();
    for (const e of data.edges) m.set(e.skill, [...(m.get(e.skill) ?? []), e]);
    return m;
  }, [data]);

  /** Links to things that were built or written, without the résumé and talks lists. */
  const built = useMemo(() => data.edges.filter((e) => work.get(e.work)!.kind !== "record"), [data, work]);

  // ---------- opening, closing, layout ----------

  useEffect(() => {
    const w = window.matchMedia("(min-width: 1100px) and (min-height: 560px)");
    const r = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => {
      setWide(w.matches);
      setReduced(r.matches);
    };
    read();
    w.addEventListener("change", read);
    r.addEventListener("change", read);
    const unlock = lockScroll();
    // The site keeps room for a scroll bar; a full-screen view needs none.
    const html = document.documentElement;
    const gutter = html.style.scrollbarGutter;
    html.style.scrollbarGutter = "auto";
    // The page behind is fully covered: take it out of reach and stop painting it.
    const behind = [...document.body.children].filter((el): el is HTMLElement => el instanceof HTMLElement && el !== root.current && !el.inert);
    for (const el of behind) {
      el.inert = true;
      el.style.visibility = "hidden";
    }
    // With a mouse or trackpad the box is ready for a paste. On a touch screen
    // that would throw the keyboard up, so the close button gets focus.
    const first = window.matchMedia("(hover: hover) and (pointer: fine)").matches ? field.current : null;
    (first ?? closeButton.current)?.focus({ preventScroll: true });
    return () => {
      w.removeEventListener("change", read);
      r.removeEventListener("change", read);
      for (const el of behind) {
        el.inert = false;
        el.style.visibility = "";
      }
      html.style.scrollbarGutter = gutter;
      unlock();
    };
  }, []);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      if (how) setHow(false);
      else if (detail) setDetail(null);
      else onClose();
      return;
    }
    if (e.key !== "Tab" || !root.current) return;
    const stops = [...root.current.querySelectorAll<HTMLElement>("button:not([disabled]), a[href], textarea, input")].filter((el) => el.offsetParent !== null && el.tabIndex >= 0);
    if (!stops.length) return;
    const [first, last] = [stops[0], stops[stops.length - 1]];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  // On opening, the drawing introduces itself: four pieces of work light up in
  // turn, once, in under five seconds. Any input ends it.
  const idle = !result && chosen.length === 0 && !how;
  const [touched, setTouched] = useState(false);
  useEffect(() => {
    if (!wide || reduced || touched || !idle) return;
    const stops = ["router", "hamr", "transformer", "tmd"];
    const timers = stops.map((id, i) => window.setTimeout(() => setTour({ kind: "work", id }), 700 + i * 950));
    timers.push(window.setTimeout(() => setTour(null), 700 + stops.length * 950));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [wide, reduced, touched, idle]);

  // ---------- job match ----------

  const match = useCallback(
    (value: string) => {
      const clean = value.trim();
      if (!clean) {
        field.current?.focus();
        return;
      }
      setText(value);
      setTouched(true);
      setResult(matchPosting(value, data, matchers));
      setRun((n) => n + 1);
      setOpen(null);
      setDetail(null);
      setHover(null);
      still.current = true;
      setShowPosting(false);
      setCopied("");
      panel.current?.scrollTo({ top: 0 });
      window.setTimeout(() => heading.current?.focus({ preventScroll: true }), 30);
    },
    [data, matchers, setHover],
  );

  const reset = () => {
    setResult(null);
    setText("");
    setDetail(null);
    setCopied("");
    panel.current?.scrollTo({ top: 0 });
    window.setTimeout(() => field.current?.focus({ preventScroll: true }), 30);
  };

  const edit = () => {
    setResult(null);
    setDetail(null);
    window.setTimeout(() => field.current?.focus({ preventScroll: true }), 30);
  };

  // ---------- skill overlaps ----------

  const toggle = (id: string) => {
    setTouched(true);
    still.current = true;
    setDetail(null);
    setCopied("");
    setChosen((now) => (now.includes(id) ? now.filter((x) => x !== id) : [...now, id]));
  };
  const rows = useMemo(() => overlap(chosen, built), [chosen, built]);
  const all = rows.filter((r) => r.has.length === chosen.length);
  const some = rows.filter((r) => r.has.length < chosen.length);
  /** For each skill, how much work would be left if it were added too. */
  const left = useMemo(() => {
    const pool = chosen.length ? new Set(rows.filter((r) => r.has.length === chosen.length).map((r) => r.work)) : null;
    const count = new Map<string, number>();
    for (const e of built) if (!pool || pool.has(e.work)) count.set(e.skill, (count.get(e.skill) ?? 0) + 1);
    return count;
  }, [chosen, rows, built]);

  // ---------- what the drawing shows ----------

  const stage: StageState = useMemo(() => {
    if (mode === "job" && result) {
      const lit = [...result.shown].sort((a, b) => a.first - b.first).map((s) => s.key);
      const count = new Map<string, number>();
      for (const e of data.edges) if (lit.includes(e.skill)) count.set(e.work, (count.get(e.work) ?? 0) + 1);
      const close = result.partly.map((p) => p.near ?? p.key).filter((k) => skill.has(k) && !lit.includes(k));
      return { run: `job-${run}`, lit, close, work: count };
    }
    if (mode === "overlap" && chosen.length) {
      return {
        run: "overlap",
        lit: chosen,
        close: [],
        work: new Map(rows.map((r) => [r.work, r.has.length])),
        full: new Set(rows.filter((r) => r.has.length === chosen.length).map((r) => r.work)),
      };
    }
    return { run: "rest", lit: [], close: [], work: new Map() };
  }, [mode, result, run, chosen, rows, data.edges, skill]);

  const focus: Focus = hover ?? detail ?? (idle && !touched ? tour : null);

  const onHover = useCallback(
    (f: Focus) => {
      setHover(f);
      if (f) setTouched(true);
    },
    [setHover],
  );

  const onPick = (f: NonNullable<Focus>) => {
    setTouched(true);
    setHow(false);
    if (mode === "overlap" && f.kind === "skill") {
      if ((edgesOf.get(f.id) ?? []).length) toggle(f.id);
      return;
    }
    setDetail((now) => (now?.id === f.id ? null : f));
    panel.current?.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  };

  // ---------- copying ----------

  const copy = async (what: "summary" | "link", value: string) => {
    let done = true;
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      done = copyBySelection(value, root.current);
    }
    setCopied(done ? what : "failed");
    window.setTimeout(() => setCopied(""), 2400);
  };

  const reason = (p: Partly) => {
    if (p.why === "listed") return "On my résumé's skills list. No project here shows it yet.";
    const name = skill.get(p.near!)!.label;
    return p.why === "alternative" ? `One option in the posting's list, and ${name} is here.` : `Closest thing here: ${name}.`;
  };

  const summary = (r: MatchResult) => {
    const total = r.shown.length + r.partly.length + r.missing.length;
    return [
      `Hariprashad Ravikumar, checked against a job posting`,
      `${r.shown.length} of the ${total} skills it names show up in work on ${data.site.replace("https://", "")}. This compares skill names only, not years or level.`,
      r.mainGap ? `What it names most is ${r.mainGap.label}, which isn't shown there.` : "",
      "",
      r.shown.length ? `Shown in work: ${r.shown.map((s) => s.label).join("; ")}` : "",
      r.partly.length ? `Close: ${r.partly.map((p) => (p.why === "listed" ? `${p.label} (résumé list only)` : `${p.label} (closest: ${skill.get(p.near!)!.label})`)).join("; ")}` : "",
      r.missing.length ? `Not shown: ${r.missing.map((s) => s.label).join("; ")}` : "",
      "",
      r.readFirst.length ? "Read first:" : "",
      ...r.readFirst.map((p, i) => `${i + 1}. ${work.get(p.work)!.title}: ${data.site}${work.get(p.work)!.page}`),
    ]
      .filter((line, i, lines) => line || (i > 0 && lines[i - 1]))
      .join("\n")
      .trim();
  };

  // ---------- pieces ----------

  const proofs = (id: string) => {
    const list = edgesOf.get(id) ?? [];
    if (!list.length) return <p className={css.small}>On my résumé&apos;s skills list. No project here shows it yet.</p>;
    return (
      <ul className={css.proofs}>
        {list.map((e) => (
          <li key={e.work}>
            <a href={proofHref(e, linkBase)} target="_blank" rel="noopener">
              {work.get(e.work)!.title}
              <span className={css.srOnly}> (opens in a new tab)</span>
            </a>
            <span className={css.quote}>{e.quote ? quoted(e.quote) : `Its stack lists ${e.stack}.`}</span>
          </li>
        ))}
      </ul>
    );
  };

  const skillRow = (id: string, optional = false) => {
    const isOpen = open === id;
    const n = (edgesOf.get(id) ?? []).length;
    return (
      <li key={id} className={css.row} onPointerEnter={() => wide && setHover({ kind: "skill", id })} onPointerLeave={() => setHover(null)}>
        <button type="button" className={css.rowButton} aria-expanded={isOpen} onFocus={() => wide && setHover({ kind: "skill", id })} onBlur={() => setHover(null)} onClick={() => setOpen(isOpen ? null : id)}>
          <i className={css.keyShown} />
          <span className={css.rowLabel}>
            {skill.get(id)!.label}
            {optional && <em>nice to have</em>}
          </span>
          <span className={css.rowCount}>{plural(n, "place")}</span>
          <Chevron />
        </button>
        {isOpen && proofs(id)}
      </li>
    );
  };

  const workRow = (id: string, has: string[]) => (
    <li key={id} className={css.workRow} onPointerEnter={() => wide && setHover({ kind: "work", id })} onPointerLeave={() => setHover(null)}>
      <a href={`${linkBase}${work.get(id)!.page}`} target="_blank" rel="noopener" onFocus={() => wide && setHover({ kind: "work", id })} onBlur={() => setHover(null)}>
        {work.get(id)!.title}
        <span className={css.srOnly}> (opens in a new tab)</span>
      </a>
      <ul className={css.proofs}>
        {has.map((s) => {
          const e = edgesOf.get(s)!.find((x) => x.work === id)!;
          return (
            <li key={s}>
              <span className={css.quote}>
                <b>{skill.get(s)!.label}.</b> {e.quote ? quoted(e.quote) : `Its stack lists ${e.stack}.`}{" "}
                <a href={proofHref(e, linkBase)} target="_blank" rel="noopener" aria-label={`See it on the page: ${skill.get(s)!.label}, ${work.get(id)!.title} (opens in a new tab)`}>
                  See it on the page
                </a>
              </span>
            </li>
          );
        })}
      </ul>
    </li>
  );

  const detailCard = detail && (
    <section className={css.detail} aria-label="Selected on the map">
      <button type="button" className={css.detailClose} aria-label="Close this detail" onClick={() => setDetail(null)}>
        <CloseIcon className={css.icon16} />
      </button>
      {detail.kind === "skill" ? (
        <>
          <h3>{skill.get(detail.id)!.label}</h3>
          {proofs(detail.id)}
        </>
      ) : (
        <>
          <h3>{work.get(detail.id)!.title}</h3>
          <p className={css.small}>Shows {plural(work.get(detail.id)!.links, "skill")}.</p>
          <div className={css.chips}>
            {data.edges
              .filter((e) => e.work === detail.id)
              .map((e) => (
                <button key={e.skill} type="button" className={css.chip} onClick={() => setDetail({ kind: "skill", id: e.skill })}>
                  {skill.get(e.skill)!.label}
                </button>
              ))}
          </div>
          <a className={css.link} href={`${linkBase}${work.get(detail.id)!.page}`} target="_blank" rel="noopener">
            Open the page
            <span className={css.srOnly}> (opens in a new tab)</span>
          </a>
        </>
      )}
    </section>
  );

  const total = result ? result.shown.length + result.partly.length + result.missing.length : 0;
  const share = total ? result!.shown.length / total : 0;

  const jobPanel = !result ? (
    <div className={css.section}>
      <h2 ref={heading} tabIndex={-1} className={css.big}>
        Paste a job description
      </h2>
      <p id={noteId} className={css.lead}>
        See which of its skills my work backs up, with the sentence that proves each one, and which it doesn&apos;t.
      </p>
      <label htmlFor={fieldId} className={css.srOnly}>
        Job description
      </label>
      <textarea
        id={fieldId}
        ref={field}
        className={css.field}
        value={text}
        placeholder="The whole posting, or just the requirements"
        // Browser spell checkers and writing add-ons can send text away.
        spellCheck={false}
        autoComplete="off"
        autoCorrect="off"
        data-gramm="false"
        data-lt-active="false"
        aria-describedby={noteId}
        onChange={(e) => {
          setTouched(true);
          setText(e.target.value);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            match(text);
          }
        }}
      />
      <div className={css.actions}>
        <button type="button" className={css.primary} disabled={!text.trim()} onClick={() => match(text)}>
          Match it
        </button>
        <span className={css.small}>Read in your browser and sent nowhere.</span>
      </div>
      <h3 className={css.h3}>No posting at hand? Try a sample</h3>
      <div className={css.chips}>
        {SAMPLES.map((s) => (
          <button key={s.label} type="button" className={css.chip} onClick={() => match(s.text)}>
            {s.label}
          </button>
        ))}
      </div>
    </div>
  ) : (
    <div className={css.section}>
      <div className={css.bar}>
        <button type="button" className={css.textButton} onClick={reset}>
          New posting
        </button>
        <button type="button" className={css.textButton} aria-expanded={showPosting} onClick={() => setShowPosting((v) => !v)}>
          {showPosting ? "Hide posting" : "Show posting"}
        </button>
      </div>
      {total === 0 ? (
        <>
          <h2 ref={heading} tabIndex={-1} className={css.big}>
            I found no skill names in that text
          </h2>
          <p className={css.lead}>The Map knows {data.skills.length + data.outside.length} skills and their other names. Try pasting the requirements section.</p>
          <button type="button" className={css.primary} onClick={edit}>
            Edit the text
          </button>
        </>
      ) : (
        <>
          <h2 ref={heading} tabIndex={-1} className={css.score}>
            <strong>
              {result.shown.length}
              <small> of {total}</small>
            </strong>{" "}
            <span>skills this posting names show up in my work.</span>
          </h2>
          {(result.mainGap || share < 0.3) && (
            <p className={css.warn}>
              {result.mainGap ? `What it names most is ${result.mainGap.label}, and that isn't shown here.` : "It asks for a different background than mine."}
            </p>
          )}
          <div className={css.meter} aria-hidden="true">
            {result.shown.length > 0 && <i className={css.meterShown} style={{ flexGrow: result.shown.length }} />}
            {result.partly.length > 0 && <i className={css.meterClose} style={{ flexGrow: result.partly.length }} />}
            {result.missing.length > 0 && <i className={css.meterMissing} style={{ flexGrow: result.missing.length }} />}
          </div>
          <p className={css.legend}>
            <span>
              <i className={css.keyShown} /> {result.shown.length} shown
            </span>
            <span>
              <i className={css.keyClose} /> {result.partly.length} close
            </span>
            <span>
              <i className={css.keyMissing} /> {result.missing.length} not shown
            </span>
          </p>
        </>
      )}
      {showPosting && <Posting text={text} result={result} />}

      {result.readFirst.length > 0 && (
        <>
          <h3 className={css.h3}>Read {result.readFirst.length === 1 ? "this" : "these"} first</h3>
          <ol className={css.first}>
            {result.readFirst.map((p) => (
              <li key={p.work} onPointerEnter={() => wide && setHover({ kind: "work", id: p.work })} onPointerLeave={() => setHover(null)}>
                <a href={`${linkBase}${work.get(p.work)!.page}`} target="_blank" rel="noopener" onFocus={() => wide && setHover({ kind: "work", id: p.work })} onBlur={() => setHover(null)}>
                  {work.get(p.work)!.title}
                  <span className={css.srOnly}> (opens in a new tab)</span>
                </a>
                <span className={css.small}>
                  {p.covers.length} of the {result.shown.length}: {p.covers.slice(0, 4).map((k) => skill.get(k)!.label).join(" · ")}
                  {p.covers.length > 4 && ` · ${p.covers.length - 4} more`}
                </span>
              </li>
            ))}
          </ol>
        </>
      )}

      {result.shown.length > 0 && (
        <>
          <h3 className={css.h3}>Shown in my work</h3>
          <ul className={css.rows}>{result.shown.map((s) => skillRow(s.key, s.optional))}</ul>
        </>
      )}
      {result.partly.length > 0 && (
        <>
          <h3 className={css.h3}>Close, but not the same</h3>
          <ul className={css.rows}>
            {result.partly.map((p) => (
              <li key={p.key} className={css.closeRow} onPointerEnter={() => wide && setHover({ kind: "skill", id: p.near ?? p.key })} onPointerLeave={() => setHover(null)}>
                <i className={css.keyClose} />
                <span className={css.rowLabel}>
                  {p.label}
                  {p.optional && <em>nice to have</em>}
                  <small>{reason(p)}</small>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
      {result.missing.length > 0 && (
        <>
          <h3 className={css.h3}>Asked for, not shown here</h3>
          <ul className={css.rows}>
            {result.missing.map((s) => (
              <li key={s.key} className={css.closeRow}>
                <i className={css.keyMissing} />
                <span className={css.rowLabel}>
                  {s.label}
                  {s.optional && <em>nice to have</em>}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
      {total > 0 && (
        <div className={css.foot}>
          <a className={css.primary} href={`${linkBase}/contact/`} target="_blank" rel="noopener">
            Get in touch
            <span className={css.srOnly}> (opens in a new tab)</span>
          </a>
          <button type="button" className={css.secondary} onClick={() => copy("summary", summary(result))}>
            {copied === "summary" ? "Copied" : copied === "failed" ? "Copying was blocked" : "Copy summary"}
          </button>
          <p className={css.small}>This compares names of skills. It can&apos;t judge depth, years or level, so please read the work behind it.</p>
        </div>
      )}
    </div>
  );

  const words = filter.trim().toLowerCase();
  const overlapPanel = (
    <div className={css.section}>
      <h2 ref={heading} tabIndex={-1} className={css.big}>
        {chosen.length === 0
          ? "Pick two or more skills"
          : chosen.length === 1
            ? `${plural(all.length, "piece")} of work ${all.length === 1 ? "uses" : "use"} ${skill.get(chosen[0])!.label}`
            : `${all.length === 0 ? "Nothing here uses" : `${plural(all.length, "piece")} of work ${all.length === 1 ? "uses" : "use"}`} ${chosen.length === 2 ? "both" : `all ${chosen.length}`}`}
      </h2>
      {chosen.length === 0 ? (
        <>
          <p className={css.lead}>See which projects use each one, and which use them all{wide ? ". You can also click skills on the map." : "."}</p>
          <div className={css.chips}>
            {PAIRS.filter((p) => p.every((id) => skill.has(id))).map((p) => (
              <button
                key={p.join()}
                type="button"
                className={css.chip}
                onClick={() => {
                  setTouched(true);
                  still.current = true;
                  setHover(null);
                  setChosen(p);
                }}
              >
                {p.map((id) => skill.get(id)!.label.split(",")[0]).join(" + ")}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className={css.chips}>
            {chosen.map((id) => (
              <button key={id} type="button" className={`${css.chip} ${css.chipOn}`} aria-label={`Remove ${skill.get(id)!.label}`} onClick={() => toggle(id)}>
                {skill.get(id)!.label}
                <CloseIcon className={css.icon12} />
              </button>
            ))}
            <button type="button" className={css.textButton} onClick={() => setChosen([])}>
              Clear
            </button>
          </div>
          {all.length > 0 && <ul className={css.works}>{all.map((r) => workRow(r.work, r.has))}</ul>}
          {chosen.length > 1 && some.length > 0 && (
            <>
              <h3 className={css.h3}>Uses some of them</h3>
              <ul className={css.somes}>
                {some.map((r) => (
                  <li key={r.work} onPointerEnter={() => wide && setHover({ kind: "work", id: r.work })} onPointerLeave={() => setHover(null)}>
                    <a href={`${linkBase}${work.get(r.work)!.page}`} target="_blank" rel="noopener">
                      {work.get(r.work)!.title}
                      <span className={css.srOnly}> (opens in a new tab)</span>
                    </a>
                    <span className={css.small}>{r.has.map((s) => skill.get(s)!.label).join(" · ")}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
          <button type="button" className={css.secondary} onClick={() => copy("link", `${data.site}/#map=${chosen.join(",")}`)}>
            {copied === "link" ? "Copied" : copied === "failed" ? "Copying was blocked" : "Copy a link to this"}
          </button>
        </>
      )}

      <h3 className={css.h3} id={`${fieldId}-all`}>
        {chosen.length === 0 ? "All skills" : all.length > 0 ? "Add another they share" : "Add another"}
      </h3>
      <div className={css.search}>
        <SearchIcon className={css.icon16} />
        <input type="text" value={filter} placeholder="Find a skill" aria-label="Find a skill" autoComplete="off" spellCheck={false} onChange={(e) => setFilter(e.target.value)} />
      </div>
      {data.groups.map((g) => {
        // With a choice made, only skills that keep a result are worth offering.
        // Typing a name still finds the rest.
        const list = data.skills.filter((s) => s.group === g.id && !s.listed && (words ? true : chosen.length === 0 || all.length === 0 || chosen.includes(s.id) || left.has(s.id)) && (!words || s.label.toLowerCase().includes(words) || s.aliases.some((a) => a.replace(/^=|!$/g, "").toLowerCase().startsWith(words))));
        if (!list.length) return null;
        return (
          <div key={g.id} className={css.group}>
            <h4>{g.label}</h4>
            <div className={css.chips}>
              {list.map((s) => {
                const on = chosen.includes(s.id);
                return (
                  <button key={s.id} type="button" aria-pressed={on} className={`${css.chip} ${on ? css.chipOn : ""} ${!on && !left.has(s.id) ? css.chipNone : ""}`} onClick={() => toggle(s.id)}>
                    {s.label} <small>{left.get(s.id) ?? 0}</small>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );

  const howPanel = (
    <div className={css.section}>
      <h2 ref={heading} tabIndex={-1} className={css.big}>
        How this works
      </h2>
      <p className={css.lead}>
        This site is a set of pages. Add the links between what I&apos;ve done and what it took, and the set becomes a graph you can ask questions.
      </p>
      <dl className={css.how}>
        <dt>The graph</dt>
        <dd>
          {data.work.length} pieces of work (W) on one side and {data.skills.length} skills (S) on the other, with {data.edges.length} links between them and none within a side. That makes it bipartite.
        </dd>
        <dt>A link needs a sentence</dt>
        <dd>Each link points at words on this site. The build looks every one up and drops the link if the words are gone, so the Map can&apos;t say more than the pages do.</dd>
        <dt>Job match</dt>
        <dd>
          Your posting becomes a set of skills, J. What&apos;s shown is <code>J ∩ S</code> and what&apos;s missing is <code>J \ S</code>. There&apos;s no AI in it and no fit score. It looks for {data.skills.length + data.outside.length} skills under{" "}
          {data.skills.reduce((n, s) => n + s.aliases.length, 0) + data.outside.reduce((n, s) => n + s.aliases.length, 0)} names, so “k8s” finds Kubernetes. A name it doesn&apos;t know is skipped, and Show posting marks the ones it read.
        </dd>
        <dt>Read these first</dt>
        <dd>A greedy set cover: the page that shows the most of what you asked for, then the one that adds the most to it. Skills the posting repeats, and skills few of my projects show, count for more.</dd>
        <dt>Skill overlaps</dt>
        <dd>
          Every skill has a neighborhood, the work it links to. Choosing two gives <code>N(a) ∩ N(b)</code>.
        </dd>
        <dt>Your text</dt>
        <dd>The matching runs in this tab. What you paste isn&apos;t sent, saved or logged.</dd>
      </dl>
      <button type="button" className={css.primary} onClick={() => setHow(false)}>
        Back to the Map
      </button>
    </div>
  );

  // Under the drawing: what it says right now, in a line.
  let band: ReactNode;
  if (mode === "job" && result && total > 0) {
    band = result.missing.length ? (
      <>
        <span className={css.bandLabel}>Asked for, not shown here</span>
        {result.missing.slice(0, 9).map((s) => (
          <span key={s.key} className={css.gap}>
            {s.label}
          </span>
        ))}
        {result.missing.length > 9 && <span className={css.bandLabel}>and {result.missing.length - 9} more</span>}
      </>
    ) : (
      <span className={css.bandLabel}>Nothing it names is missing here.</span>
    );
  } else {
    band = (
      <span className={css.bandLabel}>
        {data.work.length} pieces of work, {data.skills.length} skills and {data.edges.length} links, each backed by words on this site
      </span>
    );
  }

  const tab = (id: Mode, label: string) => (
    <button
      type="button"
      aria-pressed={mode === id && !how}
      className={css.tab}
      onClick={() => {
        setTouched(true);
        setMode(id);
        setHow(false);
        setDetail(null);
        setHover(null);
        panel.current?.scrollTo({ top: 0 });
      }}
    >
      {label}
    </button>
  );

  return createPortal(
    <div ref={root} id="skill-map" role="dialog" aria-modal="true" aria-labelledby={titleId} className={css.root}
      onKeyDown={onKeyDown}
      onPaste={(e) => {
        // Pasting a posting is the whole job, so match right away, wherever
        // focus is. Short pastes and edits to a started text stay in the box.
        const pasted = e.clipboardData.getData("text/plain");
        const inFilter = e.target instanceof HTMLInputElement;
        if (mode === "job" && !how && !inFilter && pasted.trim().length > 60 && (result || !text.trim())) {
          e.preventDefault();
          match(pasted);
        }
      }}
      onPointerMove={(e) => {
        if (e.movementX || e.movementY) still.current = false;
      }}
    >
      <div className={css.header}>
        <h1 id={titleId} className={css.title}>
          <MapIcon className={css.icon20} />
          Map
        </h1>
        <div className={css.tabs} role="group" aria-label="What to look at">
          {tab("job", "Job match")}
          {tab("overlap", "Skill overlaps")}
        </div>
        <div className={css.headerEnd}>
          <button
            type="button"
            className={css.howButton}
            aria-pressed={how}
            onClick={() => {
              setTouched(true);
              setHow((v) => !v);
              panel.current?.scrollTo({ top: 0 });
            }}
          >
            How this works
          </button>
          <button ref={closeButton} type="button" className={css.iconButton} aria-label="Close the Map" onClick={onClose}>
            <CloseIcon className={css.icon20} />
          </button>
        </div>
      </div>
      <div className={css.body}>
        <div ref={panel} className={css.panel}>
          <p role="status" className={css.srOnly}>
            {mode === "job" && result && total > 0
              ? `${result.shown.length} of ${total} skills shown, ${result.partly.length} close, ${result.missing.length} not shown.`
              : mode === "overlap" && chosen.length > 1
                ? `${plural(all.length, "piece")} of work with all ${chosen.length} skills.`
                : ""}
          </p>
          {!how && detailCard}
          {how ? howPanel : mode === "job" ? jobPanel : overlapPanel}
          {!how && (
            <button
              type="button"
              className={`${css.textButton} ${css.howInline}`}
              onClick={() => {
                setHow(true);
                panel.current?.scrollTo({ top: 0 });
              }}
            >
              How this works
            </button>
          )}
        </div>
        {wide && (
          <div className={css.view}>
            <MapStage data={data} state={stage} focus={focus} onHover={onHover} onPick={onPick} reducedMotion={reduced} />
            <div className={css.band} aria-hidden="true">
              {band}
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

function Chevron() {
  return (
    <svg viewBox="0 0 256 256" className={css.chevron} fill="none" stroke="currentColor" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M208 96l-80 80-80-80" />
    </svg>
  );
}

/** The posting itself, with every name the matcher read marked by its outcome. */
function Posting({ text, result }: { text: string; result: MatchResult }) {
  const kind = new Map<string, string>();
  for (const s of result.shown) kind.set(s.key, css.markShown);
  for (const s of result.partly) kind.set(s.key, css.markClose);
  for (const s of result.missing) kind.set(s.key, css.markMissing);
  const parts: ReactNode[] = [];
  let at = 0;
  for (const s of result.spans) {
    parts.push(text.slice(at, s.start));
    parts.push(
      <mark key={s.start} className={kind.get(s.key)}>
        {text.slice(s.start, s.end)}
      </mark>,
    );
    at = s.end;
  }
  parts.push(text.slice(at));
  return (
    <div className={css.posting} tabIndex={0} role="region" aria-label="Your posting, with the skills it names marked">
      {parts}
    </div>
  );
}
