"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import Picture from "@/components/ui/Picture";
import {
  prefersReducedMotion,
  sectionRevealTransition,
  sectionRevealViewport,
} from "@/lib/motion";

export type CoverMode =
  | { mode: "generated"; src: string; alt: string; framed?: boolean }
  | { mode: "photo"; src: string; alt: string; position?: string }
  | {
      mode: "split";
      photo: string;
      photoAlt: string;
      title: string;
      sub: string;
      tags: string[];
    }
  | { mode: "video"; mp4: string; webm: string; poster: string; alt: string }
  | { mode: "gif"; src: string; alt: string; width: number; height: number };

// Materialize-in: scale + fade together, once, as the cover enters view.
// Consistent across all three cover modes so a mixed grid doesn't pop in
// unevenly between image/split/video covers.
const coverRevealVariants = {
  hidden: { opacity: 0, scale: 0.97 },
  visible: { opacity: 1, scale: 1 },
};

export default function ProjectCover(props: CoverMode) {
  if (props.mode === "generated") {
    return (
      <motion.div
        className={`aspect-video w-full overflow-hidden rounded-t-[var(--r-md)] ${props.framed ? "cover-framed" : ""}`}
        initial="hidden"
        whileInView="visible"
        viewport={sectionRevealViewport}
        variants={coverRevealVariants}
        transition={sectionRevealTransition}
      >
        <Picture
          src={props.src}
          alt={props.alt}
          width={1280}
          height={720}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="h-full w-full object-cover"
        />
      </motion.div>
    );
  }

  if (props.mode === "photo") {
    return (
      <motion.div
        className="aspect-video w-full overflow-hidden rounded-t-[var(--r-md)] bg-[var(--surface-50)]"
        initial="hidden"
        whileInView="visible"
        viewport={sectionRevealViewport}
        variants={coverRevealVariants}
        transition={sectionRevealTransition}
      >
        <Picture
          src={props.src}
          alt={props.alt}
          width={1280}
          height={720}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="h-full w-full object-cover"
          style={props.position ? { objectPosition: props.position } : undefined}
        />
      </motion.div>
    );
  }

  if (props.mode === "split") {
    return (
      <motion.div
        className="grid aspect-video w-full overflow-hidden rounded-t-[var(--r-md)] bg-[var(--navy-solid)]"
        style={{ gridTemplateColumns: "1fr 1.15fr" }}
        initial="hidden"
        whileInView="visible"
        viewport={sectionRevealViewport}
        variants={coverRevealVariants}
        transition={sectionRevealTransition}
      >
        <div className="overflow-hidden">
          <Picture
            src={props.photo}
            alt={props.photoAlt}
            width={640}
            height={720}
            sizes="(min-width: 1024px) 16vw, (min-width: 640px) 25vw, 45vw"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="flex min-h-0 flex-col justify-center gap-1 overflow-hidden p-4 text-white sm:p-5">
          <span className="text-h3 line-clamp-2">{props.title}</span>
          <span className="text-small line-clamp-1 text-white/80">{props.sub}</span>
          <div className="mt-2 flex flex-wrap gap-x-2 gap-y-1 overflow-hidden font-mono text-xs text-white/70">
            {props.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        </div>
      </motion.div>
    );
  }

  if (props.mode === "gif") {
    return (
      <motion.div
        className="aspect-video w-full overflow-hidden rounded-t-[var(--r-md)] bg-[var(--terminal-bg)]"
        initial="hidden"
        whileInView="visible"
        viewport={sectionRevealViewport}
        variants={coverRevealVariants}
        transition={sectionRevealTransition}
      >
        {/* Animated GIFs autoplay natively on every device — no JS play()
            call needed, avoiding the autoplay-policy edge cases a <video>
            can hit. */}
        <img
          src={props.src}
          alt={props.alt}
          width={props.width}
          height={props.height}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
      </motion.div>
    );
  }

  return <VideoCover {...props} />;
}

function VideoCover({
  mp4,
  webm,
  poster,
  alt,
}: Extract<CoverMode, { mode: "video" }>) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const saveData =
      "connection" in navigator &&
      (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;

    if (prefersReducedMotion() || saveData) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <motion.div
      className="aspect-video w-full overflow-hidden rounded-t-[var(--r-md)] bg-[var(--terminal-bg)]"
      initial="hidden"
      whileInView="visible"
      viewport={sectionRevealViewport}
      variants={coverRevealVariants}
      transition={sectionRevealTransition}
    >
      <video
        ref={videoRef}
        muted
        loop
        playsInline
        preload="none"
        poster={poster}
        aria-label={alt}
        className="h-full w-full object-cover"
      >
        <source src={webm} type="video/webm" />
        <source src={mp4} type="video/mp4" />
      </video>
    </motion.div>
  );
}
