"use client";

import type { ReactNode } from "react";
import Picture from "@/components/ui/Picture";
import SocialLinks from "@/components/ui/SocialLinks";
import { LinkButton } from "@/components/ui/Button";
import { METRICS } from "@/content/metrics";
import BlurText from "@/components/rb/BlurText";
import RotatingText from "@/components/rb/RotatingText";
import TextType from "@/components/rb/TextType";
import Magnet from "@/components/rb/Magnet";
import ClickSpark from "@/components/rb/ClickSpark";
import HeroBackground from "./HeroBackground";
import { useMotionV2, useReducedMotionPref, useSiteTheme } from "./hooks";
import { useEffect, useState } from "react";
import { RiseWords } from "@/components/ui/RiseText";

const TAGLINE = "Computational physicist. I build ML and simulation software.";
const ROLES = ["Physics PhD", "Applied AI", "ML engineering", "Physics PhD"];

const BIG_TEXT = {
  fontFamily: "var(--font-sans)",
  fontSize: "clamp(24px, 6.2vw, 64px)",
  fontWeight: 600,
  letterSpacing: "-0.035em",
  lineHeight: 1.04,
} as const;

// Shared motion (Dec 25): the name is about 10.2 em wide, so 9.6% of the column
// width keeps it on one line at every screen size.
const FIT_TEXT = "clamp(24px, min(6.2vw, 9.6cqi), 64px)";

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
 * The home page's top section with the React Bits look: Threads behind the
 * name, the name blurring in, a role line that turns once, a typed tagline,
 * and buttons that lean toward the pointer. Same words, links and photo as
 * before; only the motion differs.
 */
export default function HeroLab() {
  const theme = useSiteTheme();
  const spark = theme === "light" ? "#0066cc" : "#2997ff";
  // Shared motion (Dec 25): the name uses the same word rise as every other page
  // title and may wrap; the role line turns in under 5 s; the tagline types
  // quickly and its cursor goes away when done; nothing moves with reduced
  // motion on; on phones the buttons come before the photo.
  const v2 = useMotionV2();
  const reduce = useReducedMotionPref();
  const [typed, setTyped] = useState(false);
  // The cursor blinks a moment after the line is typed, then goes away, so
  // nothing keeps blinking (typing takes about 250 ms + 18 ms a letter).
  useEffect(() => {
    if (!v2) return;
    const id = window.setTimeout(() => setTyped(true), 250 + TAGLINE.length * 18 + 1400);
    return () => window.clearTimeout(id);
  }, [v2]);

  return (
    <section className="relative isolate grid scroll-mt-20 grid-cols-1 items-center gap-10 py-12 !pb-6 md:grid-cols-[3fr_2fr] md:py-20 md:!pb-8">
      <HeroBackground kind="threads" className="-top-24" />

      <div style={v2 ? { containerType: "inline-size" } : undefined}>
        {v2 ? (
          // Sized from this column's width (cqi), so the name stays on one
          // line and never runs into the photo at in-between widths.
          <h1 className="text-[var(--ink-900)]" style={{ ...BIG_TEXT, fontSize: FIT_TEXT, whiteSpace: "nowrap" }}>
            <RiseWords text="Hariprashad Ravikumar" />
          </h1>
        ) : (
          <BlurText
            as="h1"
            text="Hariprashad Ravikumar"
            trigger="load"
            delay={90}
            stepDuration={0.4}
            className="text-[var(--ink-900)]"
            style={{ ...BIG_TEXT, whiteSpace: "nowrap", flexWrap: "nowrap" }}
          />
        )}
        <p className="mt-1 text-[var(--ink-500)]" style={v2 ? { ...BIG_TEXT, fontSize: FIT_TEXT } : BIG_TEXT}>
          {v2 && reduce ? (
            ROLES[0]
          ) : (
            <RotatingText
              key={v2 ? "v2" : "v1"}
              texts={ROLES}
              loop={false}
              rotationInterval={v2 ? 1400 : 2200}
              staggerDuration={0.02}
              effect="slide"
              mainClassName="inline-flex overflow-hidden pb-[0.14em] -mb-[0.14em]"
            />
          )}
        </p>
        <div className="relative mt-6">
          {/* Holds the line's height while it types, so nothing below moves. */}
          <p aria-hidden="true" className="text-h3 invisible font-medium">{TAGLINE}</p>
          {/* TextType sets its own `relative`, so the overlay is a wrapper. */}
          <div className="absolute inset-0">
            {v2 && reduce ? (
              <p className="text-h3 font-medium text-[var(--ink-900)]">{TAGLINE}</p>
            ) : (
              <TextType
                key={v2 ? "v2" : "v1"}
                as="p"
                text={TAGLINE}
                loop={false}
                typingSpeed={v2 ? 18 : 28}
                initialDelay={v2 ? 250 : 900}
                cursorStyle="bar"
                hideCursorWhileTyping={false}
                showCursor={!(v2 && typed)}
                className="text-h3 font-medium text-[var(--ink-900)]"
              />
            )}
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

      <div className={`flex justify-center md:justify-end ${v2 ? "order-last md:order-none" : ""}`}>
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
