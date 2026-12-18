/**
 * Stops the page scrolling behind an open dialog and, on release, puts the
 * page back exactly where it was. Locks the root element, not <body>: the
 * root clips overflow-x, so hidden overflow on <body> made <body> its own
 * scroll box and closing a dialog jumped the page back to the top.
 */
export function lockScroll(): () => void {
  const y = window.scrollY;
  const root = document.documentElement;
  const prev = root.style.overflow;
  root.style.overflow = "hidden";
  return () => {
    root.style.overflow = prev;
    if (Math.abs(window.scrollY - y) > 1) {
      // "instant" skips the page-wide smooth scrolling for this restore.
      window.scrollTo({ top: y, left: 0, behavior: "instant" as ScrollBehavior });
    }
  };
}
