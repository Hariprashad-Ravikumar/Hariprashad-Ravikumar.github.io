/** "Google Scholar" written the way Scholar's own header writes it: Google's
 *  multicolour wordmark followed by "Scholar". Sized by the parent's font size
 *  and coloured by the link, so "Scholar" changes colour on hover like any other
 *  link label. On hover or keyboard focus one underline runs under the whole
 *  wordmark (see .gs-wordmark in globals.css). The image's
 *  alt plus the word give links an accessible name of "Google Scholar". */
export const GOOGLE_WORDMARK = "/images/logos/google-wordmark.svg";

export default function GoogleScholarWordmark({ className = "", underline = false }: { className?: string; underline?: boolean }) {
  return (
    <span data-ai-text="Google Scholar" className={`gs-wordmark${underline ? " gs-underline" : ""} relative inline-block whitespace-nowrap leading-none transition-colors ${className}`}>
      {/* The wordmark's baseline sits at 75% of its height; vertical-align
          lowers it so "Google" and "Scholar" share one baseline. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={GOOGLE_WORDMARK}
        alt="Google"
        width={272}
        height={92}
        className="inline-block h-[1em] w-auto max-w-none"
        style={{ verticalAlign: "-0.235em", marginRight: "0.24em" }}
      />
      <span className="tracking-[-0.01em]">Scholar</span>
    </span>
  );
}
