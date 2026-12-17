"use client";

import Image from "next/image";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { aiProviderUrl, extractAIContext } from "@/lib/ai-context";
import { SITE_URL } from "@/lib/seo";
import { ICONS } from "@/components/ui/brand-icons";
import BrandWordmark from "@/components/ui/BrandWordmark";

// Compact footer row: quiet text links, not buttons, so it never competes
// with page content.
const actionClass = "inline-flex min-h-11 items-center gap-1.5 text-sm text-[var(--ink-500)] transition-colors hover:text-[var(--brand-900)] hover:underline disabled:opacity-60";

export default function AIShare() {
  const pathname = usePathname();
  const path = pathname === "/" ? "/" : `${pathname.replace(/\/$/, "")}/`;
  const url = `${SITE_URL}${path}`;
  const [status, setStatus] = useState("");
  const [fallback, setFallback] = useState("");
  const [copying, setCopying] = useState(false);

  function track(action: "copy" | "open", provider: "clipboard" | "chatgpt" | "claude") {
    const analytics = window as Window & { gtag?: (command: string, event: string, params: Record<string, string>) => void };
    analytics.gtag?.("event", "ai_share", { action, provider, page_path: path });
  }

  async function copy() {
    const root = document.querySelector("[data-ai-content]");
    if (!root) return;
    const title = root.querySelector("h1")?.innerText?.replace(/\s+/g, " ").trim() || document.title;
    const context = extractAIContext(root, title, url);
    setCopying(true);
    setFallback("");
    try {
      await navigator.clipboard.writeText(context);
      setStatus("Copied. Paste into your preferred AI assistant.");
      track("copy", "clipboard");
    } catch {
      setFallback(context);
      setStatus("Clipboard access is unavailable. Select and copy the text below.");
    } finally {
      setCopying(false);
    }
  }

  return (
    <div data-ai-exclude data-ai-share className="min-w-0 text-sm text-[var(--ink-500)]">
      <div className="flex flex-wrap items-center gap-x-4">
        <span>Ask an AI about this page:</span>
        <a className={actionClass} aria-label="Claude (opens in a new tab)" href={aiProviderUrl("claude", url)} target="_blank" rel="noopener noreferrer" onClick={() => track("open", "claude")}>
          <Image src="/images/brands/claude-spark.svg" alt="" width={14} height={14} className="h-3.5 w-3.5 object-contain" />
          <BrandWordmark brand="claude" underline className="text-[15px]" />
        </a>
        <a className={actionClass} aria-label="ChatGPT (opens in a new tab)" href={aiProviderUrl("chatgpt", url)} target="_blank" rel="noopener noreferrer" onClick={() => track("open", "chatgpt")}>
          <svg aria-hidden="true" viewBox={ICONS.openai.viewBox} fill="currentColor" className="h-3.5 w-3.5">
            {ICONS.openai.paths.map((p, i) => (
              <path key={i} d={p.d} />
            ))}
          </svg>
          ChatGPT
        </a>
        <button type="button" onClick={() => copy()} disabled={copying} className={actionClass}>
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <rect x="8" y="8" width="12" height="12" rx="2" />
            <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
          </svg>
          {copying ? "Copying…" : "Copy page text"}
        </button>
      </div>
      <p role="status" aria-live="polite" className="text-xs empty:hidden">{status}</p>
      {fallback && <label className="mt-3 block max-w-2xl text-sm">Page context
        <textarea readOnly value={fallback} onFocus={event => event.target.select()} rows={10} className="material-trim mt-2 w-full rounded-lg p-3 text-sm text-[var(--ink-900)] focus-visible:outline-2 focus-visible:outline-[var(--brand-500)]" />
      </label>}
    </div>
  );
}
