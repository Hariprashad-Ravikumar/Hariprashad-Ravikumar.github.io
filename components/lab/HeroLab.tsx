"use client";

import { useEffect, useState, type ReactNode } from "react";
import Picture from "@/components/ui/Picture";
import SocialLinks from "@/components/ui/SocialLinks";
import { LinkButton } from "@/components/ui/Button";
import { METRICS } from "@/content/metrics";
import BlurText from "@/components/rb/BlurText";
import RotatingText from "@/components/rb/RotatingText";
import TextType from "@/components/rb/TextType";
import Magnet from "@/components/rb/Magnet";
import ClickSpark from "@/components/rb/ClickSpark";
import HeroBackground, { type BgKind } from "./HeroBackground";
import { useSiteTheme } from "./hooks";

export const BG_KEY = "lab-bg";
const BG_KINDS: BgKind[] = ["particles", "dotgrid", "silk", "threads", "galaxy"];

/** The background picked on the preview page, or Threads (Hari's pick) by default. */
function useChosenBackground(): BgKind {
  const [kind, setKind] = useState<BgKind>("threads");
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(BG_KEY) as BgKind | null;
      if (saved && BG_KINDS.includes(saved)) setKind(saved);
    } catch {
      /* Storage blocked: keep the default. */
    }
  }, []);
  return kind;
}

const TAGLINE = "Computational physicist. I build ML and simulation software.";
const ROLES = ["Physics PhD", "Applied AI", "ML engineering", "Physics PhD"];

const BIG_TEXT = {
  fontFamily: "var(--font-sans)",
  fontSize: "clamp(24px, 6.2vw, 64px)",
  fontWeight: 600,
  letterSpacing: "-0.035em",
  lineHeight: 1.04,
} as const;

/** A button that leans toward the pointer and gives a small spark on click. */
function LivelyButton({ children, spark }: { children: ReactNode; spark: string }) {
  return (
    <Magnet padding={36} magnetStrength={5} maxOffset={8} wrapperClassName="inline-block">
      <ClickSpark sparkColor={spark} sparkSize={8} sparkRadius={18} sparkCount={8} duration={420} className="w-auto! h-auto! inline-block">
        {children}
      </ClickSpark>
    </Magnet>
  );
}

/**
 * The home page's top section with the React Bits look (preview only).
 * Same words, links and photo as the live version; only the motion differs.
 */
export default function HeroLab() {
  const background = useChosenBackground();
  const theme = useSiteTheme();
  const spark = theme === "light" ? "#0066cc" : "#2997ff";

  return (
    <section className="relative isolate grid scroll-mt-20 grid-cols-1 items-center gap-10 py-12 !pb-6 md:grid-cols-[3fr_2fr] md:py-20 md:!pb-8">
      <HeroBackground kind={background} className="-top-24" />

      <div>
        <BlurText
          as="h1"
          text="Hariprashad Ravikumar"
          trigger="load"
          delay={90}
          stepDuration={0.4}
          className="text-[var(--ink-900)]"
          style={{ ...BIG_TEXT, whiteSpace: "nowrap", flexWrap: "nowrap" }}
        />
        <p className="mt-1 text-[var(--ink-500)]" style={BIG_TEXT}>
          <RotatingText
            texts={ROLES}
            loop={false}
            rotationInterval={2200}
            staggerDuration={0.02}
            effect="slide"
            mainClassName="inline-flex overflow-hidden"
          />
        </p>
        <div className="relative mt-6">
          {/* Holds the line's height while it types, so nothing below moves. */}
          <p aria-hidden="true" className="text-h3 invisible font-medium">{TAGLINE}</p>
          {/* TextType sets its own `relative`, so the overlay is a wrapper. */}
          <div className="absolute inset-0">
            <TextType
              as="p"
              text={TAGLINE}
              loop={false}
              typingSpeed={28}
              initialDelay={900}
              cursorStyle="bar"
              hideCursorWhileTyping={false}
              className="text-h3 font-medium text-[var(--ink-900)]"
            />
          </div>
        </div>

        <p className="text-body prose-measure mt-6 text-[var(--ink-700)]">
          At <strong className="font-semibold text-[var(--ink-900)]">Western Digital</strong> I derived
          closed-form models for heat-assisted magnetic recording and built the simulator that engineers
          in the US and Japan now use. My PhD at New Mexico State University applied GPUs and machine
          learning to lattice QCD: {METRICS.observables.value} observables, CUDA C++ pipelines, and
          symbolic regression on noisy Monte Carlo data.
        </p>
      </div>

      <div className="flex justify-center md:justify-end">
        <div className="hero-portrait w-full max-w-[200px] overflow-hidden rounded-full sm:max-w-[260px] md:max-w-[320px]">
          <Picture
            src="/images/hero/headshot"
            alt="Portrait of Hariprashad Ravikumar"
            width={640}
            height={640}
            priority
            sizes="(min-width: 768px) 340px, 260px"
            className="aspect-square w-full object-cover"
          />
        </div>
      </div>

      <div className="md:col-span-2 md:-mt-6">
        <div className="flex flex-wrap items-center gap-3">
          <LivelyButton spark={spark}>
            <LinkButton href="/projects/" variant="primary">
              View projects
            </LinkButton>
          </LivelyButton>
          <LivelyButton spark={spark}>
            <LinkButton href="/cv/CV_HARI.pdf" variant="secondary" target="_blank" rel="noopener noreferrer">
              Download résumé
            </LinkButton>
          </LivelyButton>
        </div>
        <SocialLinks className="mt-3" />
      </div>
    </section>
  );
}
