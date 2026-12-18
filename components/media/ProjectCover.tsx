"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import Picture from "@/components/ui/Picture";
import YouTubeLoop from "@/components/media/YouTubeLoop";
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
  | {
      mode: "video";
      mp4: string;
      webm: string;
      poster: string;
      alt: string;
      /* A tall phone-shaped recording: shown whole, centred on a navy stage,
         instead of being cropped or padded with black bars. Give its size. */
      portrait?: { width: number; height: number };
    }
  | { mode: "gif"; src: string; alt: string; width: number; height: number }
  | { mode: "youtube"; id: string; alt: string };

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

  if (props.mode === "youtube") {
    return (
      <motion.div
        className="relative z-10 w-full overflow-hidden rounded-t-[var(--r-md)]"
        initial="hidden"
        whileInView="visible"
        viewport={sectionRevealViewport}
        variants={coverRevealVariants}
        transition={sectionRevealTransition}
      >
        <YouTubeLoop id={props.id} title={props.alt} />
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
  portrait,
}: Extract<CoverMode, { mode: "video" }>) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const saveData =
      "connection" in navigator &&
      (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;

    if (prefersReducedMotion() || saveData) return;

    /* iOS (Safari and Chrome, both WebKit) only autoplays a video that is
       muted as an attribute, not just as a React prop, so set both. */
    video.muted = true;
    video.defaultMuted = true;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");

    let inView = false;

    const tryPlay = () => {
      if (!inView || !video.paused || document.hidden) return;
      const attempt = video.play();
      if (attempt) attempt.catch(() => {});
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) tryPlay();
        else video.pause();
      },
      { threshold: 0.25 },
    );
    observer.observe(video);

    /* Retry when the data arrives, when the tab or app comes back to the
       front, and when the page is restored from the back/forward cache:
       iPhone browsers pause videos in all of these cases and a single
       play() call made too early can be rejected. In Low Power Mode iOS
       refuses autoplay; the first touch anywhere on the page counts as a
       gesture, so retry then too. Until then the poster stays visible. */
    const onVisibility = () => tryPlay();
    const onGesture = () => tryPlay();
    video.addEventListener("canplay", tryPlay);
    video.addEventListener("loadeddata", tryPlay);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pageshow", onVisibility);
    window.addEventListener("touchend", onGesture, { passive: true });
    window.addEventListener("click", onGesture);

    return () => {
      observer.disconnect();
      video.removeEventListener("canplay", tryPlay);
      video.removeEventListener("loadeddata", tryPlay);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pageshow", onVisibility);
      window.removeEventListener("touchend", onGesture);
      window.removeEventListener("click", onGesture);
    };
  }, []);

  return (
    <motion.div
      className={
        portrait
          ? "cover-stage flex aspect-video w-full items-center justify-center overflow-hidden rounded-t-[var(--r-md)]"
          : "aspect-video w-full overflow-hidden rounded-t-[var(--r-md)] bg-[var(--terminal-bg)]"
      }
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
        preload="metadata"
        poster={poster}
        aria-label={alt}
        width={portrait?.width}
        height={portrait?.height}
        style={portrait ? { aspectRatio: `${portrait.width} / ${portrait.height}` } : undefined}
        className={
          portrait
            ? "h-[86%] w-auto rounded-[10px] object-cover shadow-[0_14px_36px_rgb(0_0_0/0.45)] ring-1 ring-white/15"
            : "h-full w-full object-cover"
        }
      >
        {/* MP4 (H.264) first: iPhone browsers pick the first source they
            think they can play, and some WebM files they then fail to decode. */}
        <source src={mp4} type="video/mp4" />
        <source src={webm} type="video/webm" />
      </video>
    </motion.div>
  );
}
