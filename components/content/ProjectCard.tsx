"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import SpotlightCard from "@/components/ui/SpotlightCard";
import Tag from "@/components/ui/Tag";
import RepoStats from "@/components/content/RepoStats";
import ProjectCover from "@/components/media/ProjectCover";
import type { Project } from "@/content/projects";
import { GitHubIcon, GoogleCloudIcon, HuggingFaceIcon, LinkedInIcon, type IconKey } from "@/components/ui/brand-icons";
import { springPress } from "@/lib/springs";
import { useLabFlags } from "@/components/lab/LabFlags";
import { useLazyComponent, useMedia, useMotionV2, useSiteTheme } from "@/components/lab/hooks";
import type { ComponentType, CSSProperties, ReactNode } from "react";

type RBCardProps = { className?: string; style?: CSSProperties; children?: ReactNode; theme?: "dark" | "light"; spotlightColor?: string; intensity?: number; spotlightSize?: number; borderGlow?: number };

const MotionLink = motion.create(Link);

const LINK_ICONS: Partial<Record<IconKey, typeof GitHubIcon>> = {
  github: GitHubIcon,
  googlecloud: GoogleCloudIcon,
  linkedin: LinkedInIcon,
  huggingface: HuggingFaceIcon,
};

/** The card's frame: today's glow on live pages, React Bits SpotlightCard on preview pages. */
function CardShell({
  RBCard,
  theme,
  className,
  children,
}: {
  RBCard: ComponentType<RBCardProps> | null;
  theme: "dark" | "light" | null;
  className: string;
  children: ReactNode;
}) {
  if (!RBCard) return <SpotlightCard className={className}>{children}</SpotlightCard>;
  return (
    <RBCard
      className={`${className} rounded-[var(--r-md)]! p-0! focus-within:ring-2 focus-within:ring-[var(--brand-500)]`}
      theme={theme ?? "dark"}
      spotlightColor={theme === "light" ? "rgba(0, 102, 204, 0.18)" : "rgba(41, 151, 255, 0.22)"}
      intensity={0.9}
      spotlightSize={320}
      borderGlow={0.8}
      style={{ "--spotlight-card-surface": "var(--glass-surface-bg)", "--spotlight-card-border": "var(--glass-surface-border)" } as CSSProperties}
    >
      {children}
    </RBCard>
  );
}

export default function ProjectCard({ project }: { project: Project }) {
  const caseStudyHref = project.hasCaseStudy ? `/projects/${project.slug}/` : null;

  const { rb } = useLabFlags();
  const theme = useSiteTheme();
  const v2 = useMotionV2();
  const finePointer = useMedia("(hover: hover) and (pointer: fine)");
  // The React Bits SpotlightCard glow, loaded on demand. Shared motion (Dec 25):
  // only for a mouse or trackpad; touch screens get the plain card and its
  // press, so the glow doesn't flash each time a scroll starts on a card.
  const glow = rb && (!v2 || finePointer);
  const RBCard = useLazyComponent<RBCardProps>(glow, () => import("@/components/rb/RBSpotlightCard"));
  const cardClass = `relative flex h-full flex-col overflow-hidden ${caseStudyHref ? "cursor-pointer" : ""}`;
  return (
    <CardShell RBCard={glow ? RBCard : null} theme={theme} className={cardClass}>
      {caseStudyHref && (
        <Link
          href={caseStudyHref}
          className="absolute inset-0 z-0"
          aria-label={project.title}
          tabIndex={-1}
        />
      )}
      <ProjectCover {...project.cover} />
      <div className="@container flex flex-1 flex-col gap-2.5 p-5">
        <h3 className="text-h3 text-[var(--ink-900)]">{project.title}</h3>
        <p className="text-body flex-1 text-[var(--ink-500)]">{project.oneLiner}</p>
        <div className="flex flex-wrap gap-1.5">
          {project.tags.map((tag) => (
            <Tag key={tag}>{tag}</Tag>
          ))}
        </div>
        {project.repoStats && <RepoStats repo={project.repoStats} className="relative z-10 self-start" />}
        {project.links.length > 0 && (
          <div
            className={`relative z-10 mt-auto pt-1 text-sm font-medium text-[var(--brand-500)] ${
              project.links.length > 3 ? "grid grid-cols-2 gap-x-4 @md:flex @md:flex-wrap @md:gap-x-5" : "flex flex-wrap gap-x-5"
            }`}
          >
            {project.links.map((link) =>
              link.href.startsWith("/") ? (
                <MotionLink
                  key={link.label}
                  href={link.href}
                  aria-label={`${link.label}: ${project.title}`}
                  className="inline-flex min-h-11 items-center whitespace-nowrap font-semibold underline-offset-4 hover:underline"
                  whileTap={{ scale: 0.96 }}
                  transition={springPress}
                >
                  {link.label}
                </MotionLink>
              ) : (
                <motion.a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${link.label} for ${project.title} (opens in a new tab)`}
                  className="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap underline-offset-4 hover:underline"
                  whileTap={{ scale: 0.96 }}
                  transition={springPress}
                >
                  {(() => {
                    const Icon = link.icon ? LINK_ICONS[link.icon] : undefined;
                    return Icon ? <Icon className="h-3.5 w-auto" /> : null;
                  })()}
                  {link.label}
                </motion.a>
              ),
            )}
          </div>
        )}
      </div>
    </CardShell>
  );
}
