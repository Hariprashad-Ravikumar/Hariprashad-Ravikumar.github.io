"use client";

import { useEffect } from "react";

/* Next.js scrolls a new page's segment into view on navigation. The sticky
   header sits above that segment in the flow, so pages landed a header's
   height below the top. This sits inside the keyed page transition, so it
   mounts with each new page (after the old one's exit) and puts the page at
   the very top. Hash links (#section), back/forward restoration and the
   first load are left alone. */
let firstLoad = true;
let popped = false;
if (typeof window !== "undefined") {
  window.addEventListener("popstate", () => {
    popped = true;
  });
}

export default function ScrollToTop() {
  useEffect(() => {
    if (firstLoad) {
      firstLoad = false;
      return;
    }
    if (popped) {
      popped = false;
      return;
    }
    if (window.location.hash) return;
    const toTop = () => window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    toTop();
    const id = requestAnimationFrame(toTop);
    return () => cancelAnimationFrame(id);
  }, []);

  return null;
}
