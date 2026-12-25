import type { CSSProperties, ElementType } from "react";

/**
 * Text that rises in word by word, once, in the motion v2 preview (CSS only,
 * see .rise-word in globals.css). The words are plain text in the HTML, so
 * search engines, screen readers, copy and no-JavaScript visitors get the
 * sentence as it is. Outside the preview it renders as still text.
 */
export function RiseWords({ text, start = 0 }: { text: string; start?: number }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <>
      {words.map((word, i) => (
        <span key={`${word}-${i}`}>
          <span className="rise-word" style={{ "--i": start + i } as CSSProperties}>
            {word}
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </>
  );
}

/** A page title (h1 by default) built from RiseWords. */
export default function RiseText({
  text,
  as,
  className = "",
  style,
}: {
  text: string;
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
}) {
  const Tag = (as ?? "h1") as ElementType;
  return (
    <Tag className={className} style={style}>
      <RiseWords text={text} />
    </Tag>
  );
}
