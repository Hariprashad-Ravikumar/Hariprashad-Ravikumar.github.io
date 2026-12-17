"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import Picture from "@/components/ui/Picture";
import SocialLinks from "@/components/ui/SocialLinks";
import { LinkButton } from "@/components/ui/Button";
import { METRICS } from "@/content/metrics";
import Section from "@/components/layout/Section";
import { springDefault } from "@/lib/springs";
import { sectionRevealTransition, sectionRevealVariants, sectionStaggerContainer } from "@/lib/motion";

const TAGLINE = "Computational physicist. I build ML and simulation software.";

// Fade + scale-in for the portrait — arrives just after the text cascade,
// hinting the reader's eye from words to photo. Kept separate from
// sectionRevealVariants since the portrait's own `style.y` already carries
// the scroll-parallax motion value and shouldn't also be driven by a `y`
// variant.
const heroImageVariants = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: { opacity: 1, scale: 1 },
};

export default function Hero() {
  const heroRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const rawParallax = useTransform(scrollYProgress, [0, 1], [0, -40]);
  const parallax = useSpring(rawParallax, springDefault);
  const reduceMotion = useReducedMotion();

  return (
    <Section className="grid grid-cols-1 items-center gap-10 !pb-6 md:grid-cols-[3fr_2fr] md:!pb-8">
      <motion.div initial="hidden" animate="visible" variants={sectionStaggerContainer}>
        <motion.h1
          variants={sectionRevealVariants}
          transition={sectionRevealTransition}
          className="text-[var(--ink-900)]"
          style={{
            fontFamily: "var(--font-serif), Georgia, serif",
            fontSize: "clamp(22px, 6.4vw, 64px)",
            fontWeight: 600,
            letterSpacing: "-0.02em",
            lineHeight: 1.05,
            whiteSpace: "nowrap",
          }}
        >
          Hariprashad Ravikumar
        </motion.h1>
        <motion.p
          variants={sectionRevealVariants}
          transition={sectionRevealTransition}
          className="mt-3 text-[var(--ink-700)]"
          style={{
            fontFamily: "var(--font-serif), Georgia, serif",
            fontSize: "clamp(20px, 3vw, 32px)",
            fontWeight: 500,
            letterSpacing: "-0.015em",
            lineHeight: 1.15,
          }}
        >
          Physics PhD
        </motion.p>
        <motion.div variants={sectionRevealVariants} transition={sectionRevealTransition} className="mt-3">
          <p className="text-h3 font-normal text-[var(--ink-500)]">{TAGLINE}</p>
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
          className="hero-portrait w-full max-w-[200px] overflow-hidden rounded-full border border-[var(--glass-surface-border)] sm:max-w-[260px] md:max-w-[340px]"
          style={{ y: reduceMotion ? 0 : parallax }}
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
          <span className="gradient-ring-cta">
            <LinkButton href="/cv/CV_HARI.pdf" variant="secondary" target="_blank" rel="noopener noreferrer">
              Download résumé
            </LinkButton>
          </span>
        </div>
        <SocialLinks className="mt-3" />
      </motion.div>
    </Section>
  );
}
