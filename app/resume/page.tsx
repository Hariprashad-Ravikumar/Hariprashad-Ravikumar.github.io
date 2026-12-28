import Link from "next/link";
import RiseText from "@/components/ui/RiseText";
import PageJsonLd from "@/components/seo/PageJsonLd";
import Container from "@/components/layout/Container";
import { LinkButton } from "@/components/ui/Button";
import EmailReveal from "@/components/ui/EmailReveal";
import Tag from "@/components/ui/Tag";
import ResumeSection from "@/components/content/ResumeSection";
import ResumeSideNav from "@/components/content/ResumeSideNav";
import {
  AWARDS,
  CERTIFICATIONS,
  COURSEWORK,
  EDUCATION,
  INDUSTRY_EXPERIENCE,
  LEADERSHIP,
  RESEARCH_EXPERIENCE,
  SCHOOLS,
  TEACHING,
  TECHNICAL_SKILLS,
  WORKSHOPS,
} from "@/content/resume";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Résumé | Hariprashad Ravikumar",
  description:
    "Full curriculum vitae: Western Digital R&D, PhD in Physics at NMSU, publications, awards, and technical skills.",
  path: "/resume/",
  image: "/og/resume.jpg",
});

export default function ResumePage() {
  return (
    <Container>
      <PageJsonLd type="ProfilePage" name={"Résumé"} description={String(metadata.description)} path={"/resume/"} />
      <div className="flex flex-col gap-8 py-10 md:py-14 lg:flex-row lg:gap-12">
        <ResumeSideNav />

        <div className="min-w-0 flex-1">
          <RiseText text="Résumé" className="text-h1 text-[var(--ink-900)]" />
          <div className="rise-after mb-8 mt-5 flex flex-wrap gap-3">
            <LinkButton href="/cv/CV_HARI.pdf" variant="primary" target="_blank" rel="noopener noreferrer">
              Download PDF
            </LinkButton>
            <EmailReveal variant="secondary">Show email</EmailReveal>
          </div>

          <ResumeSection id="industry" title="Industry experience">
            {INDUSTRY_EXPERIENCE.map((role) => (
              <div key={role.role}>
                <p className="text-h3 text-[var(--ink-900)]">{role.role}</p>
                <p className="text-small text-[var(--ink-500)]">
                  {role.org} · {role.dates}
                </p>
                <ul className="prose-measure mt-2 list-disc pl-5">
                  {role.bullets.map((bullet) => (
                    <li key={bullet} className="text-body mb-1 text-[var(--ink-700)]">
                      {bullet}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </ResumeSection>

          <ResumeSection id="education" title="Education">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <tbody>
                  {EDUCATION.map((row) => (
                    <tr key={row.degree} className="border-t border-[var(--glass-border)] first:border-t-0">
                      <td className="whitespace-nowrap py-2 pr-4 align-top text-sm text-[var(--ink-500)]">{row.dates}</td>
                      <td className="whitespace-nowrap py-2 pr-4 align-top text-sm font-semibold text-[var(--ink-900)]">{row.degree}</td>
                      <td className="py-2 align-top text-sm text-[var(--ink-700)]">{row.org}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-3">
              <p className="text-h3 text-[var(--ink-900)]">Graduate-level coursework</p>
              <div className="overflow-x-auto">
                <table className="mt-2 w-full text-left">
                  <tbody>
                    {COURSEWORK.map((row) => (
                      <tr key={row.area} className="border-t border-[var(--glass-border)] first:border-t-0">
                        <td className="py-2 pr-4 align-top text-sm font-semibold text-[var(--ink-900)]">
                          {row.area}
                        </td>
                        <td className="py-2 text-sm text-[var(--ink-700)]">{row.items}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </ResumeSection>

          <ResumeSection id="skills" title="Technical skills">
            {TECHNICAL_SKILLS.map((group) => (
              <div key={group.group} className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:gap-4">
                <p className="w-44 shrink-0 text-sm font-semibold text-[var(--ink-900)]">{group.group}</p>
                <div className="flex flex-wrap gap-1.5">
                  {group.items.map((item) => (
                    <Tag key={item}>{item}</Tag>
                  ))}
                </div>
              </div>
            ))}
          </ResumeSection>

          <ResumeSection id="research" title="Research experience">
            {RESEARCH_EXPERIENCE.map((role) => (
              <div key={role.role}>
                <p className="text-h3 text-[var(--ink-900)]">{role.role}</p>
                <p className="text-body prose-measure mt-1 text-[var(--ink-700)]">{role.desc}</p>
              </div>
            ))}
          </ResumeSection>

          <ResumeSection id="publications" title="Publications">
            <Link
              href="/publications/"
              className="material-trim group flex items-center justify-between gap-4 rounded-[var(--r-md)] p-4 sm:p-5"
            >
              <span>
                <span className="text-body block font-semibold text-[var(--ink-900)]">See all publications</span>
                <span className="text-small block text-[var(--ink-500)]">
                  Peer-reviewed work, preprints, manuscripts in preparation and conference proceedings.
                </span>
              </span>
            </Link>
          </ResumeSection>

          <ResumeSection id="awards" title="Awards">
            <ul className="flex flex-col gap-3">
              {AWARDS.map((award) => (
                <li key={award.title}>
                  <p className="text-body font-semibold text-[var(--ink-900)]">{award.title}</p>
                  <p className="text-small text-[var(--ink-500)]">{award.org}</p>
                </li>
              ))}
            </ul>
          </ResumeSection>

          <ResumeSection id="certifications" title="Certifications">
            <ul className="flex flex-col gap-3">
              {CERTIFICATIONS.map((cert) => (
                <li key={cert.title}>
                  <p className="text-body font-semibold text-[var(--ink-900)]">{cert.title}</p>
                  {(cert.org || cert.issued) && (
                    <p className="text-small text-[var(--ink-500)]">
                      {[cert.org, cert.issued].filter(Boolean).join(" · ")}
                    </p>
                  )}
                  {cert.credentialId && (
                    <p className="mt-0.5 font-mono text-xs text-[var(--ink-400)]">ID {cert.credentialId}</p>
                  )}
                  {cert.href && (
                    <a
                      href={cert.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-small inline-flex min-h-7 items-center font-medium text-[var(--brand-500)] hover:underline"
                    >
                      View certificate
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </ResumeSection>

          <ResumeSection id="schools" title="Schools and workshops">
            <div>
              <p className="text-h3 text-[var(--ink-900)]">Internships and schools attended</p>
              <ul className="mt-2 flex flex-col gap-3">
                {SCHOOLS.map((school) => (
                  <li key={school.title}>
                    <p className="text-body font-semibold text-[var(--ink-900)]">{school.title}</p>
                    <p className="text-small text-[var(--ink-500)]">
                      {school.org} · {school.dates}
                    </p>
                    {school.note && <p className="text-small text-[var(--ink-500)]">{school.note}</p>}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-3">
              <p className="text-h3 text-[var(--ink-900)]">Workshops and courses attended</p>
              <ul className="mt-2 flex flex-col gap-3">
                {WORKSHOPS.map((workshop) => (
                  <li key={workshop.title}>
                    <p className="text-body font-semibold text-[var(--ink-900)]">{workshop.title}</p>
                    <p className="text-small text-[var(--ink-500)]">
                      {workshop.org} · {workshop.dates}
                    </p>
                    {workshop.note && <p className="text-small text-[var(--ink-500)]">{workshop.note}</p>}
                  </li>
                ))}
              </ul>
            </div>
          </ResumeSection>

          <ResumeSection id="teaching" title="Teaching">
            {TEACHING.map((role) => (
              <div key={role.role}>
                <p className="text-h3 text-[var(--ink-900)]">{role.role}</p>
                <p className="text-body prose-measure mt-1 text-[var(--ink-700)]">{role.desc}</p>
              </div>
            ))}
          </ResumeSection>

          <ResumeSection id="leadership" title="Leadership">
            {LEADERSHIP.map((role) => (
              <div key={role.role}>
                <p className="text-h3 text-[var(--ink-900)]">{role.role}</p>
                <p className="text-body prose-measure mt-1 text-[var(--ink-700)]">{role.desc}</p>
              </div>
            ))}
          </ResumeSection>
        </div>
      </div>
    </Container>
  );
}
