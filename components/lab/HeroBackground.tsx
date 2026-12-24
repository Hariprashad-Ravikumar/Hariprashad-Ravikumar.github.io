"use client";

import dynamic from "next/dynamic";
import { useAfterIdle, useSiteTheme, useSmallScreen } from "./hooks";

export type BgKind = "particles" | "dotgrid" | "silk" | "threads" | "galaxy";

export const BG_LABELS: Record<BgKind, string> = {
  particles: "Particles",
  dotgrid: "DotGrid",
  silk: "Silk",
  threads: "Threads",
  galaxy: "Galaxy",
};

// Each background is its own chunk, loaded only when a page shows it.
const Particles = dynamic(() => import("@/components/rb/Particles"), { ssr: false });
const DotGrid = dynamic(() => import("@/components/rb/DotGrid"), { ssr: false });
const Silk = dynamic(() => import("@/components/rb/Silk"), { ssr: false });
const Threads = dynamic(() => import("@/components/rb/Threads"), { ssr: false });
const Galaxy = dynamic(() => import("@/components/rb/Galaxy"), { ssr: false });

function Scene({ kind, light, small }: { kind: BgKind; light: boolean; small: boolean }) {
  const dpr = small ? 1 : 1.5;
  switch (kind) {
    case "particles":
      return (
        <Particles
          particleCount={small ? 90 : 180}
          particleSpread={12}
          speed={0.05}
          particleColors={light ? ["#0058b0", "#2f6fbf", "#1d1d1f"] : ["#ffffff", "#2997ff", "#a9c9ff"]}
          particleBaseSize={light ? (small ? 95 : 120) : small ? 70 : 90}
          alphaParticles
          moveParticlesOnHover={!small}
          particleHoverFactor={0.4}
          glow={0.4}
          twinkle={0.4}
          clickBurst={false}
          lightMode={light}
          pixelRatio={dpr}
          opacity={light ? 1 : 0.85}
        />
      );
    case "dotgrid":
      return (
        <DotGrid
          dotSize={3}
          gap={22}
          baseColor={light ? "#d3d9e3" : "#2b303a"}
          activeColor={light ? "#0066cc" : "#2997ff"}
          proximity={130}
          glow={0.3}
          clickShock={false}
          mouseInteraction={!small}
          dpr={dpr}
        />
      );
    case "silk":
      return (
        <Silk
          speed={2.5}
          color={light ? "#c9daf0" : "#16263f"}
          sheenColor={light ? "#ffffff" : "#5b8fd6"}
          sheen={0.35}
          glow={0.2}
          clickRipple={false}
          mouseInteraction={!small}
          interactionStrength={0.5}
          lightMode={light}
          dpr={dpr}
        />
      );
    case "threads":
      return (
        <Threads
          color={light ? "#4d6f99" : "#2997ff"}
          accentColor={light ? "#0066cc" : "#8cc4ff"}
          lineCount={small ? 45 : 80}
          amplitude={1.1}
          distance={0.35}
          speed={0.35}
          brightness={light ? 0.9 : 1.15}
          enableMouseInteraction={!small}
          opacity={light ? 0.5 : 0.65}
        />
      );
    case "galaxy":
      return (
        <Galaxy
          transparent
          lightMode={light}
          hueShift={210}
          saturation={0.35}
          density={small ? 0.6 : 0.9}
          glowIntensity={0.2}
          twinkleIntensity={0.3}
          starSpeed={0.3}
          speed={0.6}
          mouseRepulsion={false}
          clickWarp={false}
          dpr={dpr}
          opacity={light ? 0.7 : 0.9}
        />
      );
  }
}

/**
 * A React Bits background, drawn behind a section. It loads after the page
 * is idle, fades out toward the bottom so text below stays easy to read, and
 * never takes clicks. With reduced motion turned on, each React Bits
 * background draws one still frame instead of moving.
 */
export default function HeroBackground({
  kind,
  className = "",
  fullBleed = true,
  fadeTo = "62%",
}: {
  kind: BgKind;
  className?: string;
  /** Span the whole window width instead of the content column. */
  fullBleed?: boolean;
  /** Where the fade-out at the bottom starts. */
  fadeTo?: string;
}) {
  const theme = useSiteTheme();
  const ready = useAfterIdle();
  const small = useSmallScreen();
  const mask = `linear-gradient(to bottom, black ${fadeTo}, transparent)`;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute -z-10 overflow-hidden ${
        fullBleed ? "inset-y-0 left-1/2 w-screen -translate-x-1/2" : "inset-0"
      } ${className}`.trim()}
      style={{ maskImage: mask, WebkitMaskImage: mask }}
    >
      {theme && ready && (
        <div className="h-full w-full animate-[lab-fade-in_1.2s_ease-out_both]">
          <Scene key={`${kind}-${theme}`} kind={kind} light={theme === "light"} small={small} />
        </div>
      )}
    </div>
  );
}
