"use client";

import { useEffect } from "react";

/**
 * Mengaktifkan mode solid pada header sticky saat halaman di-scroll
 * dan menggerakkan garis progres blueprint 3px di tepi bawah header.
 */
export function StickyHeaderFx({ headerId }: { headerId: string }) {
  useEffect(() => {
    const header = document.getElementById(headerId);
    if (!header) return;
    let raf = 0;

    const update = () => {
      raf = 0;
      const y = window.scrollY;
      header.dataset.scrolled = y > 28 ? "true" : "false";
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, y / max));
      header.style.setProperty("--scroll-p", p.toFixed(4));
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [headerId]);

  return null;
}
