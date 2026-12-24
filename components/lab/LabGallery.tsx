"use client";

import { useEffect, useState, type ReactNode } from "react";
import BlurText from "@/components/rb/BlurText";
import RotatingText from "@/components/rb/RotatingText";
import TextType from "@/components/rb/TextType";
import SplitText from "@/components/rb/SplitText";
import ScrollReveal from "@/components/rb/ScrollReveal";
import Magnet from "@/components/rb/Magnet";
import ClickSpark from "@/components/rb/ClickSpark";
import HeroBackground, { BG_LABELS, type BgKind } from "./HeroBackground";
import MetricTile from "@/components/ui/MetricTile";
import { BG_KEY } from "./HeroLab";
import { useSiteTheme } from "./hooks";

const HOME_CHOICES: { kind: BgKind; note: string }[] = [
  { kind: "particles", note: "A quiet starfield that drifts and leans away from the pointer." },
  { kind: "dotgrid", note: "A grid of dots that light up near the pointer." },
  { kind: "silk", note: "Soft moving fabric, the calmest of the four." },
  { kind: "threads", note: "Fine flowing lines, like field lines." },
];

function Tile({ kind, title, note, action }: { kind: BgKind; title: string; note: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="relative isolate h-56 overflow-hidden rounded-[var(--r-md)] border border-[var(--line)] bg-[var(--surface-0,transparent)]">
        <HeroBackground kind={kind} fullBleed={false} fadeTo="100%" />
        <div className="absolute bottom-3 left-4 text-h3 font-semibold text-[var(--ink-900)]">{title}</div>
      </div>
      <div className="flex items-start justify-between gap-3">
        <p className="text-small text-[var(--ink-500)]">{note}</p>
        {action}
      </div>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="material-surface rounded-[var(--r-md)] p-5">
      <h3 className="text-small mb-3 font-semibold uppercase tracking-wide text-[var(--ink-500)]">{title}</h3>
      {children}
    </div>
  );
}

/** Every React Bits part used in the redesign, on its own, so each can be judged. */
export default function LabGallery() {
  const theme = useSiteTheme();
  const spark = theme === "light" ? "#0066cc" : "#2997ff";
  const [chosen, setChosen] = useState<BgKind>("particles");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(BG_KEY) as BgKind | null;
      if (saved && saved in BG_LABELS) setChosen(saved);
    } catch {
      /* Storage blocked: keep the default. */
    }
  }, []);

  const choose = (kind: BgKind) => {
    setChosen(kind);
    try {
      window.localStorage.setItem(BG_KEY, kind);
    } catch {
      /* Storage blocked: the choice lasts for this page only. */
    }
  };

  return (
    <div className="flex flex-col gap-14 pb-20">
      <section>
        <h2 className="text-h2 text-[var(--ink-900)]">Home page background</h2>
        <p className="text-body mt-2 max-w-2xl text-[var(--ink-500)]">
          Pick one and open the Home preview to see it behind your name. Your pick is saved in this browser.
        </p>
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {HOME_CHOICES.map(({ kind, note }) => (
            <Tile
              key={kind}
              kind={kind}
              title={BG_LABELS[kind]}
              note={note}
              action={
                <button
                  type="button"
                  onClick={() => choose(kind)}
                  aria-pressed={chosen === kind}
                  className={`shrink-0 rounded-full px-3 py-1 text-sm font-semibold transition-colors ${
                    chosen === kind
                      ? "bg-[var(--cta-bg)] text-[var(--cta-fg)]"
                      : "border border-[var(--line)] text-[var(--ink-700)] hover:bg-[var(--surface-50)]"
                  }`}
                >
                  {chosen === kind ? "On Home" : "Use on Home"}
                </button>
              }
            />
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-h2 text-[var(--ink-900)]">Research page background</h2>
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <Tile kind="galaxy" title="Galaxy" note="A dimmed starfield behind the Research title, a nod to the physics." />
        </div>
      </section>

      <section>
        <h2 className="text-h2 text-[var(--ink-900)]">Text effects</h2>
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          <Panel title="BlurText · your name">
            <BlurText text="Hariprashad Ravikumar" trigger="view" delay={90} className="text-h2 font-semibold text-[var(--ink-900)]" />
          </Panel>
          <Panel title="RotatingText · role line">
            <p className="text-h2 font-semibold text-[var(--ink-500)]">
              <RotatingText
                texts={["Physics PhD", "Applied AI", "ML engineering", "Physics PhD"]}
                loop={false}
                rotationInterval={2200}
                effect="slide"
                mainClassName="inline-flex overflow-hidden"
              />
            </p>
          </Panel>
          <Panel title="TextType · tagline (GSAP)">
            <TextType
              as="p"
              text="Computational physicist. I build ML and simulation software."
              loop={false}
              typingSpeed={28}
              startOnVisible
              cursorStyle="bar"
              className="text-h3 font-medium text-[var(--ink-900)]"
            />
          </Panel>
          <Panel title="SplitText · page titles (GSAP)">
            <SplitText text="Projects" tag="h2" splitType="chars" effect="rise" delay={30} className="text-h1 text-[var(--ink-900)]" textAlign="left" />
          </Panel>
          <Panel title="CountUp · project numbers">
            <div className="grid grid-cols-3 gap-4">
              <MetricTile value="0.645" label="F1 score" />
              <MetricTile value="23 MB" label="model size" />
              <MetricTile value="75,000+" label="CPU/GPU hours" />
            </div>
          </Panel>
          <Panel title="ScrollReveal · a highlight line (GSAP)">
            <ScrollReveal textClassName="text-h3 font-medium text-[var(--ink-900)]" baseOpacity={0.15} enableBlur>
              I use GPU-accelerated HPC and machine learning to get physics out of noisy simulation data.
            </ScrollReveal>
          </Panel>
        </div>
      </section>

      <section>
        <h2 className="text-h2 text-[var(--ink-900)]">Buttons</h2>
        <p className="text-body mt-2 max-w-2xl text-[var(--ink-500)]">
          Move the pointer near a button: it leans toward you (Magnet). Click it for a small spark (ClickSpark). Both are off on touch screens.
        </p>
        <div className="mt-6 flex flex-wrap gap-4">
          {["View projects", "Download résumé"].map((label, i) => (
            <Magnet key={label} padding={36} magnetStrength={5} maxOffset={8} wrapperClassName="inline-block">
              <ClickSpark sparkColor={spark} sparkSize={8} sparkRadius={18} sparkCount={8} duration={420} className="w-auto! h-auto! inline-block">
                <button
                  type="button"
                  className={`rounded-[var(--r-sm)] px-5 py-2.5 text-sm font-semibold ${
                    i === 0 ? "bg-[var(--cta-bg)] text-[var(--cta-fg)]" : "border border-[var(--line)] text-[var(--ink-900)]"
                  }`}
                >
                  {label}
                </button>
              </ClickSpark>
            </Magnet>
          ))}
        </div>
      </section>
    </div>
  );
}
