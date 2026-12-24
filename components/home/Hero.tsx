"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import Picture from "@/components/ui/Picture";
import SocialLinks from "@/components/ui/SocialLinks";
import { LinkButton } from "@/components/ui/Button";
import { METRICS } from "@/content/metrics";
import Section from "@/components/layout/Section";
import { sectionRevealTransition, sectionRevealVariants, sectionStaggerContainer } from "@/lib/motion";
import { useLabFlags } from "@/components/lab/LabFlags";

// The React Bits version shown only on the preview pages (/lab/). Its code is
// a separate download that the live home page never asks for.
const HeroLab = dynamic(() => import("@/components/lab/HeroLab"));

const TAGLINE = "Computational physicist. I build ML and simulation software.";

// Fade + scale-in for the portrait — arrives just after the text cascade,
// hinting the reader's eye from words to photo. Kept separate from
// sectionRevealVariants since the portrait's own `style.y` already carries
// the scroll-parallax motion value and shouldn't also be driven by a `y`
// variant.
const heroImageVariants = {
  hidden: { opacity: 1, scale: 1 },
  visible: { opacity: 1, scale: 1 },
};

export default function Hero() {
  const heroRef = useRef<HTMLDivElement | null>(null);
  const { rb } = useLabFlags();
  if (rb) return <HeroLab />;

  return (
    <Section className="grid grid-cols-1 items-center gap-10 !pb-6 md:grid-cols-[3fr_2fr] md:!pb-8">
      <motion.div initial="hidden" animate="visible" variants={sectionStaggerContainer}>
        <motion.h1
          variants={sectionRevealVariants}
          transition={sectionRevealTransition}
          className="text-[var(--ink-900)]"
          style={{
            fontFamily: "var(--font-sans)",
            fontSize: "clamp(24px, 6.2vw, 64px)",
            fontWeight: 600,
            letterSpacing: "-0.035em",
            lineHeight: 1.04,
            whiteSpace: "nowrap",
          }}
        >
          Hariprashad Ravikumar
        </motion.h1>
        <motion.p
          variants={sectionRevealVariants}
          transition={sectionRevealTransition}
          className="mt-1 text-[var(--ink-500)]"
          style={{
            fontFamily: "var(--font-sans)",
            fontSize: "clamp(24px, 6.2vw, 64px)",
            fontWeight: 600,
            letterSpacing: "-0.035em",
            lineHeight: 1.04,
          }}
        >
          Physics PhD
        </motion.p>
        <motion.div variants={sectionRevealVariants} transition={sectionRevealTransition} className="mt-6">
          <p className="text-h3 font-medium text-[var(--ink-900)]">{TAGLINE}</p>
        </motion.div>

        <motion.p
          variants={sectionRevealVariants}
          transition={sectionRevealTransition}
          className="text-body prose-measure mt-6 text-[var(--ink-700)]"
        >
          At <strong className="font-semibold text-[var(--ink-900)]">Western Digital</strong> I derived
          closed-form models for heat-assisted magnetic recording and built the simulator that engineers
          in the US and Japan now use. My PhD at New Mexico State University applied GPUs and machine
          learning to lattice QCD: {METRICS.observables.value} observables, CUDA C++ pipelines, and
          symbolic regression on noisy Monte Carlo data.
        </motion.p>
      </motion.div>

      <div ref={heroRef} className="flex justify-center md:justify-end">
        <motion.div
          className="hero-portrait w-full max-w-[200px] overflow-hidden rounded-full sm:max-w-[260px] md:max-w-[320px]"
          
          initial="hidden"
          animate="visible"
          variants={heroImageVariants}
          transition={{ ...sectionRevealTransition, delay: 0.3 }}
        >
          <Picture
            src="/images/hero/headshot"
            alt="Portrait of Hariprashad Ravikumar"
            width={640}
            height={640}
            priority
            sizes="(min-width: 768px) 340px, 260px"
            className="aspect-square w-full object-cover"
          />
        </motion.div>
      </div>

      <motion.div
        initial="hidden"
        animate="visible"
        variants={sectionRevealVariants}
        transition={{ ...sectionRevealTransition, delay: 0.3 }}
        className="md:col-span-2 md:-mt-6"
      >
        <div className="flex flex-wrap items-center gap-3">
          <LinkButton href="/projects/" variant="primary">
            View projects
          </LinkButton>
          <LinkButton href="/cv/CV_HARI.pdf" variant="secondary" target="_blank" rel="noopener noreferrer">
            Download résumé
          </LinkButton>
        </div>
        <SocialLinks className="mt-3" />
      </motion.div>
    </Section>
  );
}
