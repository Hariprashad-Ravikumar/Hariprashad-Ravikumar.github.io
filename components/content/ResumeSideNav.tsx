"use client";

import { useEffect, useState } from "react";

const SECTIONS = [
  { id: "industry", label: "Industry experience" },
  { id: "education", label: "Education" },
  { id: "skills", label: "Technical skills" },
  { id: "research", label: "Research experience" },
  { id: "publications", label: "Publications" },
  { id: "awards", label: "Awards" },
  { id: "certifications", label: "Certifications" },
  { id: "schools", label: "Schools and workshops" },
  { id: "teaching", label: "Teaching" },
  { id: "leadership", label: "Leadership" },
];

export default function ResumeSideNav() {
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    const elements = SECTIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: "-15% 0px -70% 0px", threshold: 0 },
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <nav aria-label="Résumé sections" className="sticky top-24 hidden w-52 shrink-0 flex-col gap-0.5 self-start lg:flex">
      {SECTIONS.map((section) => {
        const active = section.id === activeId;
        return (
          <a
            key={section.id}
            href={`#${section.id}`}
            aria-current={active ? "location" : undefined}
            className={`flex min-h-10 items-center rounded-[var(--r-sm)] px-3 text-sm transition-colors ${
              active
                ? "bg-[color-mix(in_srgb,var(--brand-500)_12%,transparent)] font-semibold text-[var(--brand-500)]"
                : "text-[var(--ink-500)] hover:bg-[var(--surface-50)] hover:text-[var(--ink-900)]"
            }`}
          >
            {section.label}
          </a>
        );
      })}
    </nav>
  );
}
