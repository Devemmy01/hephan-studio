"use client";

import { useEffect } from "react";
import { isAcademyAppPath, isStandalonePwa } from "@/lib/academy-app";

/**
 * Inside the installed Academy app, links to anything that isn't an app
 * screen (the main site, public course pages, other sites) open in the
 * browser instead of inside the app window.
 */
export default function InstalledAppLinks() {
  useEffect(() => {
    if (!isStandalonePwa()) return;

    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest?.("a[href]");
      if (!(anchor instanceof HTMLAnchorElement) || anchor.hasAttribute("download")) return;

      const url = new URL(anchor.href, window.location.href);
      if (!/^https?:$/.test(url.protocol)) return; // mailto:, tel: and the like
      if (url.origin === window.location.origin && isAcademyAppPath(url.pathname)) return;

      // Capture phase: stop the click before Next's <Link> routes it in-app.
      event.preventDefault();
      event.stopPropagation();
      window.open(url.toString(), "_blank", "noopener,noreferrer");
    }

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
