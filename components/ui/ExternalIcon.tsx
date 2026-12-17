import { ArrowUpRightIcon } from "@/components/ui/ArrowIcons";

/** "Opens in a new tab" mark for external text links (bold Lucide arrow).
 *  Decorative: the link's own aria-label already says it opens in a new tab. */
export default function ExternalIcon({ className = "" }: { className?: string }) {
  return <ArrowUpRightIcon className={`h-3 w-3 opacity-80 ${className}`} />;
}
