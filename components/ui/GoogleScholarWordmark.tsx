/** "Google Scholar" written the way Scholar's own header writes it: Google's
 *  multicolour wordmark followed by "Scholar" in grey. Sized by the parent's
 *  font size, so it drops in wherever the plain label used to be. The image's
 *  alt plus the word give links an accessible name of "Google Scholar". */
export const GOOGLE_WORDMARK = "/images/logos/google-wordmark.svg";

export default function GoogleScholarWordmark({ className = "" }: { className?: string }) {
  return (
    <span data-ai-text="Google Scholar" className={`inline-block whitespace-nowrap leading-none ${className}`}>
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
      <span className="gs-scholar tracking-[-0.01em]">Scholar</span>
    </span>
  );
}
