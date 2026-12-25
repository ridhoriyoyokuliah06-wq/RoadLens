"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * One observer for every [data-reveal] element. Lives in the layout so server
 * components stay server components. Re-runs on navigation and picks up
 * elements mounted later (client components such as the detector workspace).
 */
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    let raf = 0;
    let io: IntersectionObserver | null = null;
    let mo: MutationObserver | null = null;

    const observe = (el: HTMLElement) => {
      if (!io || el.classList.contains("is-in") || el.dataset.revealSeen === "1") return;
      el.dataset.revealSeen = "1";
      io.observe(el);
    };

    const scan = (root: ParentNode) => {
      if (root instanceof HTMLElement && root.matches("[data-reveal]")) observe(root);
      root.querySelectorAll<HTMLElement>("[data-reveal]").forEach(observe);
    };

    const run = () => {
      if (!("IntersectionObserver" in window)) {
        document
          .querySelectorAll<HTMLElement>("[data-reveal]")
          .forEach((el) => el.classList.add("is-in"));
        return;
      }
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              io?.unobserve(entry.target);
            }
          }
        },
        { rootMargin: "0px 0px -6% 0px", threshold: 0.06 },
      );
      scan(document);
      mo = new MutationObserver((records) => {
        for (const rec of records) {
          rec.addedNodes.forEach((node) => {
            if (node instanceof HTMLElement) scan(node);
          });
        }
      });
      mo.observe(document.body, { childList: true, subtree: true });
    };

    raf = requestAnimationFrame(run);
    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
      mo?.disconnect();
    };
  }, [pathname]);

  return null;
}
