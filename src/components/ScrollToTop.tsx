"use client";

import { useEffect } from "react";

/**
 * Next.js may preserve the current scroll position when the next page is
 * already visible in the viewport. Report pages should always open at their
 * masthead, regardless of where the report link appeared on the previous page.
 */
export default function ScrollToTop({
  navigationKey,
}: {
  navigationKey: string;
}) {
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [navigationKey]);

  return null;
}
