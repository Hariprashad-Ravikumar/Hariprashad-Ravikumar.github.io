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
    video.loop = true;
    video.playsInline = true;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");

    let onScreen = true;
    let refusals = 0;
    const tryPlay = () => {
      if (document.visibilityState !== "visible" || !onScreen || !video.paused) return;
      video.muted = true;
      video.play().then(
        () => {
          refusals = 0;
        },
        () => {
          /* Refused (e.g. iOS Low Power Mode): the poster stays up. */
          refusals += 1;
        },
      );
    };
    tryPlay();

    // Resume whenever Safari or the OS paused the clip: tab hidden and shown
    // again, a theme switch, the card scrolling back into view, or a stray
    // pause (there are no controls, so no pause comes from the visitor).
    const onVisible = () => tryPlay();
    const onPause = () => {
      // Don't spin if the browser keeps refusing; the events above still retry.
      if (refusals < 3) window.setTimeout(tryPlay, 150);
    };
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pageshow", onVisible);
    window.addEventListener("themechange", onVisible);
    scheme.addEventListener("change", onVisible);
    video.addEventListener("pause", onPause);
    video.addEventListener("canplay", onVisible);

    const io =
      "IntersectionObserver" in window
        ? new IntersectionObserver(([entry]) => {
            onScreen = entry.isIntersecting;
            tryPlay();
          })
        : null;
    io?.observe(video);

    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pageshow", onVisible);
      window.removeEventListener("themechange", onVisible);
      scheme.removeEventListener("change", onVisible);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("canplay", onVisible);
      io?.disconnect();
    };
  }, []);

  return (
    <video
      ref={ref}
      autoPlay
      muted
      loop
      playsInline
      disablePictureInPicture
      preload="auto"
      poster="/video/phd-stage-walk-poster.jpg"
      aria-label="Hariprashad Ravikumar crossing the stage and being hooded by Dr. Michael Engelhardt at the New Mexico State University commencement, December 11, 2026"
      className={className}
    >
      <source src="/video/phd-stage-walk.webm" type="video/webm" />
      <source src="/video/phd-stage-walk.mp4" type="video/mp4" />
    </video>
  );
}
