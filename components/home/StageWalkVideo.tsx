"use client";

import { useEffect, useRef } from "react";

/**
 * Muted, looping, inline clip of the PhD stage walk. Browsers only autoplay
 * video that is muted and inline, and React sets `muted` as a property rather
 * than an attribute, so it is forced again here before calling play(). If the
 * browser still refuses (for example iOS Low Power Mode), the poster stays up.
 */
export default function StageWalkVideo({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.defaultMuted = true;
    video.muted = true;
    video.setAttribute("muted", "");
    const tryPlay = () => video.play().catch(() => {});
    tryPlay();
    // Resume if the tab was hidden and the browser paused the clip.
    const onVisible = () => {
      if (document.visibilityState === "visible" && video.paused) tryPlay();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);

  return (
    <video
      ref={ref}
      autoPlay
      muted
      loop
      playsInline
      disablePictureInPicture
      preload="metadata"
      poster="/video/phd-stage-walk-poster.jpg"
      aria-label="Hariprashad Ravikumar crossing the stage and being hooded by Dr. Michael Engelhardt at the New Mexico State University commencement, December 11, 2026"
      className={className}
    >
      <source src="/video/phd-stage-walk.webm" type="video/webm" />
      <source src="/video/phd-stage-walk.mp4" type="video/mp4" />
    </video>
  );
}
