/**
 * Cloudflare Turnstile settings for the "Show email" check.
 *
 * TURNSTILE_SITE_KEY is a public site key (safe to ship). The value below is
 * Cloudflare's documented always-pass TEST key; swap in the real key from the
 * Cloudflare dashboard (Turnstile > Add site) before this goes live.
 *
 * Note: this site is static (GitHub Pages), so the token is not verified on a
 * server. The check keeps the address out of the HTML and JS bundle and makes
 * a person pass Turnstile before it is assembled, which stops simple scrapers.
 * Full verification would need a small server step (for example a free
 * Cloudflare Worker calling /siteverify) that returns the address only for a
 * valid token.
 */
export const TURNSTILE_SITE_KEY = "1x00000000000000000000AA";

export const TURNSTILE_SCRIPT_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type TurnstileRenderOptions = {
  sitekey: string;
  theme?: "light" | "dark" | "auto";
  size?: "normal" | "flexible" | "compact";
  callback?: (token: string) => void;
  "error-callback"?: () => void;
  "expired-callback"?: () => void;
};

export type TurnstileApi = {
  render: (container: HTMLElement, options: TurnstileRenderOptions) => string;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let loading: Promise<TurnstileApi> | null = null;

/** Loads the Turnstile script once, on first use, and resolves with its API. */
export function loadTurnstile(): Promise<TurnstileApi> {
  if (typeof window === "undefined") return Promise.reject(new Error("no window"));
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (loading) return loading;

  loading = new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = TURNSTILE_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.turnstile) resolve(window.turnstile);
      else reject(new Error("Turnstile did not load"));
    };
    script.onerror = () => {
      loading = null;
      script.remove();
      reject(new Error("Turnstile did not load"));
    };
    document.head.appendChild(script);
  });
  return loading;
}
