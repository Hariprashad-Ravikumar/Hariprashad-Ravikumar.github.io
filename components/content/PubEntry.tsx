import type { Publication } from "@/content/publications";
import BrandWordmark from "@/components/ui/BrandWordmark";
import JournalCredibility from "@/components/ui/JournalCredibility";

export default function PubEntry({
  pub,
  showCredibility = false,
  index,
  citedBy,
}: {
  pub: Publication;
  showCredibility?: boolean;
  /** 1-based number shown in front of the entry; omit for an unnumbered list. */
  index?: number;
  /** Google Scholar citation count, shown only when above zero. */
  citedBy?: number;
}) {
  return (
    <li className="flex gap-3 border-t border-[var(--glass-border)] py-4">
      {index !== undefined && (
        <span aria-hidden="true" className="text-body w-6 shrink-0 tabular-nums text-[var(--ink-500)]">
          {index}.
        </span>
      )}
      <div className="min-w-0 flex-1">
      <p className="text-body text-[var(--ink-900)]">
        {pub.authors} <span className="font-semibold">{pub.title}</span> {pub.venue}
      </p>
      {showCredibility && pub.credibility && (
        <div className="mt-3">
          <JournalCredibility journal={pub.credibility} />
        </div>
      )}
      <div className="mt-1.5 flex flex-wrap items-center gap-x-4 text-sm font-medium text-[var(--brand-500)]">
        {pub.links.map((link) =>
          link.href ? (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-7 items-center gap-1.5 hover:underline"
            >
              {link.label === "arXiv" ? <BrandWordmark brand="arxiv" underline /> : link.label}
            </a>
          ) : (
            <span key={link.label} className="text-[var(--ink-400)] opacity-60" title="TODO(hari): link not yet available">
              {link.label}
            </span>
          ),
        )}
        {citedBy !== undefined && citedBy > 0 && (
          <span className="font-normal text-[var(--ink-500)]">
            Cited by {citedBy.toLocaleString("en-US")}
          </span>
        )}
      </div>
      </div>
    </li>
  );
}
