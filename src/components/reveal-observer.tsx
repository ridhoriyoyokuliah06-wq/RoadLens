"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

function animateCount(el: HTMLElement) {
  if (el.dataset.counted === "1") return;
  const target = Number(el.dataset.countup);
  if (!Number.isFinite(target)) return;
  el.dataset.counted = "1";

  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const locale = document.documentElement.lang === "en" ? "en-US" : "id-ID";
  const fmt = new Intl.NumberFormat(locale);
  if (reduced || target <= 1) {
    el.textContent = fmt.format(target);
    return;
  }

  const start = performance.now();
  const dur = target > 100 ? 950 : 620;
  const tick = (now: number) => {
    const t = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = fmt.format(Math.round(target * eased));
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/**
 * Observer tunggal untuk semua elemen `[data-reveal]` dan angka `[data-countup]`.
 *
 * Penting: memakai `WeakSet` lokal per instance observer (BUKAN atribut DOM global
 * `dataset.revealSeen`), sehingga navigasi klien `<Link>` di Next.js App Router
 * tidak pernah membuat elemen halaman baru tertahan di `opacity: 0`.
 */
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const revealAll = () => {
      document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => el.classList.add("is-in"));
      document.querySelectorAll<HTMLElement>("[data-countup]").forEach(animateCount);
    };

    if (reduced || !("IntersectionObserver" in window)) {
      revealAll();
      return;
    }

    const seen = new WeakSet<Element>();
    const revealEl = (el: HTMLElement) => {
      el.classList.add("is-in");
      el.querySelectorAll<HTMLElement>("[data-countup]").forEach(animateCount);
      if (el.matches("[data-countup]")) animateCount(el);
    };

    const inOrAboveView = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      return r.top < window.innerHeight * 0.96;
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            revealEl(entry.target as HTMLElement);
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -4% 0px", threshold: 0.02 },
    );

    const observe = (el: HTMLElement) => {
      if (el.classList.contains("is-in") || seen.has(el)) return;
      seen.add(el);
      if (inOrAboveView(el)) {
        revealEl(el);
        return;
      }
      io.observe(el);
    };

    const scan = (root: ParentNode) => {
      if (root instanceof HTMLElement && root.matches("[data-reveal]")) observe(root);
      root.querySelectorAll<HTMLElement>("[data-reveal]").forEach(observe);
      root.querySelectorAll<HTMLElement>("[data-countup]").forEach((el) => {
        if (inOrAboveView(el)) animateCount(el);
      });
    };

    const onScroll = () => {
      document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)").forEach((el) => {
        if (inOrAboveView(el)) {
          revealEl(el);
          io.unobserve(el);
        }
      });
    };

    const raf = requestAnimationFrame(() => scan(document));
    const mo = new MutationObserver((records) => {
      for (const rec of records) {
        rec.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) scan(node);
        });
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    // Pengaman akhir: pastikan elemen di layar selalu terlihat walau navigasi cepat
    const safety = window.setTimeout(onScroll, 220);
    const safety2 = window.setTimeout(onScroll, 700);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(safety);
      window.clearTimeout(safety2);
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);

  return null;
}
