"use client";

import { lockScroll } from "@/lib/scroll-lock";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { MailIcon } from "@/components/ui/brand-icons";
import { springDefault } from "@/lib/springs";
import { revealEmail } from "@/lib/protected-email";
import { TURNSTILE_SITE_KEY, loadTurnstile } from "@/lib/turnstile";

type Status = "loading" | "ready" | "error" | "verified";

/**
 * "Show email" trigger plus a small sheet with a Cloudflare Turnstile check.
 * The address is built only after the check passes and lives in memory, so a
 * page refresh hides it again. Use `variant` for the site's button styles, or
 * leave it out and pass `className` to style the trigger like a plain link.
 */
export default function EmailReveal({
  children,
  variant,
  className = "",
}: {
  children: ReactNode;
  variant?: "primary" | "secondary";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  // The sheet is portaled to <body> once first opened, and stays mounted so
  // its closing animation can play.
  const [used, setUsed] = useState(false);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const show = () => {
    returnFocusRef.current = document.activeElement as HTMLElement | null;
    setUsed(true);
    setOpen(true);
  };

  const close = useCallback(() => {
    setOpen(false);
    returnFocusRef.current?.focus({ preventScroll: true });
  }, []);

  const trigger =
    variant != null ? (
      <Button
        type="button"
        variant={variant}
        className={className}
        aria-haspopup="dialog"
        data-email-reveal=""
        onClick={show}
      >
        {children}
      </Button>
    ) : (
      <button type="button" className={className} aria-haspopup="dialog" data-email-reveal="" onClick={show}>
        {children}
      </button>
    );

  return (
    <>
      {trigger}
      {used && createPortal(<EmailSheet open={open} onClose={close} />, document.body)}
    </>
  );
}

/* Verification survives closing and reopening the sheet on the same page,
   but never a reload: it is module memory only, nothing in storage. */
let verifiedThisPage = false;

function EmailSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const reducedMotion = useReducedMotion();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const widgetRef = useRef<HTMLDivElement | null>(null);
  const [status, setStatus] = useState<Status>(verifiedThisPage ? "verified" : "loading");
  const [email, setEmail] = useState<string | null>(verifiedThisPage ? revealEmail() : null);
  const [copied, setCopied] = useState(false);

  // Keyboard: Escape closes, Tab stays inside the sheet. Lock page scroll.
  useEffect(() => {
    if (!open) return;
    panelRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'button, [href], iframe, [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    const unlock = lockScroll();
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      unlock();
    };
  }, [open, onClose]);

  // Load Turnstile only once the sheet is open, and render the widget.
  useEffect(() => {
    if (!open || verifiedThisPage) return;
    let widgetId: string | null = null;
    let cancelled = false;
    setStatus("loading");

    loadTurnstile()
      .then((turnstile) => {
        if (cancelled || !widgetRef.current) return;
        const dark = document.documentElement.dataset.theme === "dark";
        widgetId = turnstile.render(widgetRef.current, {
          sitekey: TURNSTILE_SITE_KEY,
          theme: dark ? "dark" : "light",
          size: "flexible",
          callback: () => {
            verifiedThisPage = true;
            setEmail(revealEmail());
            setStatus("verified");
          },
          "error-callback": () => setStatus("error"),
          "expired-callback": () => setStatus("ready"),
        });
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });

    return () => {
      cancelled = true;
      // Let the sheet finish fading out before the widget is taken away,
      // so it doesn't blink out ahead of the rest of the sheet.
      const id = widgetId;
      if (id)
        window.setTimeout(() => {
          try {
            window.turnstile?.remove(id);
          } catch {
            /* Already gone with its container. */
          }
        }, 400);
    };
  }, [open]);

  const copy = async () => {
    if (!email) return;
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* Clipboard blocked: the address stays selectable on screen. */
    }
  };

  const panelInitial = reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 };
  // The panel leaves on a short timed exit, not the spring, so it is gone
  // before the check widget is removed 400ms after closing.
  const panelAnimate = reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.001 : 0.2 }}
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/40 p-4 backdrop-blur-sm sm:items-center"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="email-sheet-title"
            tabIndex={-1}
            initial={panelInitial}
            animate={panelAnimate}
            exit={{ ...panelInitial, transition: { duration: reducedMotion ? 0.001 : 0.18, ease: "easeIn" } }}
            transition={reducedMotion ? { duration: 0.15 } : springDefault}
            className="material-surface w-full max-w-[360px] rounded-[var(--r-lg)] p-5 text-[var(--ink-900)] shadow-[var(--shadow-lg)] outline-none"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <MailIcon className="h-4 w-auto text-[var(--ink-500)]" />
                <h2 id="email-sheet-title" className="text-body font-bold!">
                  Email
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="-mr-1 -mt-1 inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink-500)] transition-colors hover:bg-[var(--surface-50)] hover:text-[var(--ink-900)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-500)]"
              >
                <svg viewBox="0 0 16 16" aria-hidden="true" className="h-3.5 w-3.5">
                  <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {status === "verified" && email ? (
                <motion.div
                  key="email"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={reducedMotion ? { duration: 0.001 } : springDefault}
                  className="mt-4"
                >
                  <p className="text-small text-[var(--ink-500)]">Thanks. Here it is:</p>
                  <p className="mt-1 select-all break-all text-[17px] font-semibold text-[var(--ink-900)]" aria-live="polite">
                    {email}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button type="button" variant="secondary" onClick={copy}>
                      {copied ? "Copied" : "Copy"}
                    </Button>
                    <a
                      href={`mailto:${email}`}
                      className="glass-sheen inline-flex items-center justify-center gap-2 rounded-[var(--r-sm)] bg-[var(--cta-bg)] px-5 py-2.5 text-sm font-semibold text-[var(--cta-fg)] transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-500)] focus-visible:ring-offset-2"
                    >
                      Send email
                    </a>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="check"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reducedMotion ? 0.001 : 0.15 }}
                  className="mt-3"
                >
                  <p className="text-small text-[var(--ink-500)]">
                    Quick check that you&rsquo;re human, then the address appears here.
                  </p>
                  {/* The check is a fixed 65px box with its own square 1px border.
                      Rounding it here used to cut that border at the corners, and
                      a few pixels of line gap showed under it. So this box is the
                      same 65px, the widget sits 1px past each edge, and the box
                      draws the rounded border instead. */}
                  <div className="mt-4 h-[65px] overflow-hidden rounded-[10px] border border-[var(--line)]">
                    <div ref={widgetRef} className="-m-px leading-[0] [&_iframe]:block" />
                  </div>
                  {status === "loading" && (
                    <p className="text-small mt-2 text-[var(--ink-500)]" aria-live="polite">
                      Loading the check…
                    </p>
                  )}
                  {status === "error" && (
                    <p className="text-small mt-2 text-[var(--ink-700)]" role="alert">
                      The check didn&rsquo;t load. Please try again, or reach me on LinkedIn.
                    </p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
