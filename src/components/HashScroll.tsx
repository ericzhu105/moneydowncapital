"use client";

import { useEffect } from "react";

/**
 * Scrolls to the URL hash after mount. Needed because this route streams behind
 * a loading.tsx Suspense fallback: the anchor target isn't in the DOM when the
 * browser makes its one native scroll attempt, so we retry until it appears.
 */
export default function HashScroll() {
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;

    let tries = 0;
    const attempt = () => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (tries++ < 25) {
        setTimeout(attempt, 100);
      }
    };
    attempt();
  }, []);

  return null;
}
