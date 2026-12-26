"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Mesin gerak global ringan tanpa dependensi tambahan untuk:
 * 1. Parallax scrolling (`[data-parallax]`) via properti CSS `translate: 0 var(--py)`
 *    sehingga tidak bentrok dengan `transform` milik `[data-reveal]`, animasi latar, maupun 3D tilt.
 * 2. Efek kemiringan 3D reaktif kursor + kilau spekular (`[data-tilt]`), khusus pointer presisi
 *    (`hover: hover` & `pointer: fine`) agar scroll sentuh di ponsel tetap ringan dan mulus.
 * 3. Pelacakan cahaya sorot kursor (`[data-spot]`) untuk micro-interaction kartu & tombol.
 *
 * Seluruh efek otomatis nonaktif bila pengguna mengaktifkan `prefers-reduced-motion: reduce`.
 */
export function MotionFx() {
  const pathname = usePathname();

  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      document.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
        el.style.setProperty("--py", "0px");
      });
      return;
    }

    /* ---------- 1. Parallax Scrolling ---------- */
    let parallaxEls: HTMLElement[] = [];
    const lastPy = new WeakMap<HTMLElement, number>();
    let rafId = 0;

    const collectParallax = () => {
      parallaxEls = Array.from(document.querySelectorAll<HTMLElement>("[data-parallax]"));
    };

    const updateParallax = () => {
      rafId = 0;
      const vh = window.innerHeight || 800;
      const isNarrow = window.innerWidth <= 860;
      const scale = isNarrow ? 0.42 : 1;

      for (const el of parallaxEls) {
        if (!el.isConnected) continue;
        if (isNarrow && el.dataset.parallaxDesktop === "true") {
          if ((lastPy.get(el) ?? 0) !== 0) {
            lastPy.set(el, 0);
            el.style.setProperty("--py", "0px");
          }
          continue;
        }

        const speed = Number(el.dataset.parallax || "0");
        if (!Number.isFinite(speed) || speed === 0) continue;

        const rect = el.getBoundingClientRect();
        if (rect.bottom < -260 || rect.top > vh + 260) continue;

        // Kurangi pergeseran sebelumnya agar perhitungan selalu memakai posisi layout asli (tanpa feedback loop)
        const prev = lastPy.get(el) ?? 0;
        const baseTop = rect.top - prev;
        const centerDelta = baseTop + rect.height * 0.5 - vh * 0.5;
        const maxShift = Number(el.dataset.parallaxMax || "44");
        const next = Math.max(-maxShift, Math.min(maxShift, centerDelta * speed * scale));

        if (Math.abs(next - prev) >= 0.15) {
          lastPy.set(el, next);
          el.style.setProperty("--py", `${next.toFixed(2)}px`);
        }
      }
    };

    const scheduleParallax = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateParallax);
    };

    collectParallax();
    scheduleParallax();

    const mo = new MutationObserver(() => {
      collectParallax();
      scheduleParallax();
    });
    mo.observe(document.body, { childList: true, subtree: true });

    window.addEventListener("scroll", scheduleParallax, { passive: true });
    window.addEventListener("resize", scheduleParallax, { passive: true });

    /* ---------- 2. 3D Tilt + Cursor Spotlight (hanya desktop/pointer presisi) ---------- */
    const finePointer = window.matchMedia?.("(hover: hover) and (pointer: fine)").matches;
    let activeTilt: HTMLElement | null = null;
    let activeSpot: HTMLElement | null = null;

    const resetTilt = (el: HTMLElement | null) => {
      if (!el) return;
      el.removeAttribute("data-tilting");
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
    };

    const resetSpot = (el: HTMLElement | null) => {
      if (!el) return;
      el.removeAttribute("data-spotting");
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      const target = e.target instanceof Element ? e.target : null;

      // Spotlight tracking ([data-spot])
      const spotEl = target?.closest<HTMLElement>("[data-spot]") ?? null;
      if (activeSpot && activeSpot !== spotEl) resetSpot(activeSpot);
      activeSpot = spotEl;
      if (spotEl) {
        const r = spotEl.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          const sx = ((e.clientX - r.left) / r.width) * 100;
          const sy = ((e.clientY - r.top) / r.height) * 100;
          spotEl.style.setProperty("--mx", `${sx.toFixed(1)}%`);
          spotEl.style.setProperty("--my", `${sy.toFixed(1)}%`);
          spotEl.setAttribute("data-spotting", "true");
        }
      }

      // 3D Tilt ([data-tilt])
      const tiltEl = target?.closest<HTMLElement>("[data-tilt]") ?? null;
      if (activeTilt && activeTilt !== tiltEl) resetTilt(activeTilt);
      activeTilt = tiltEl;
      if (!tiltEl) return;

      // Jangan miringkan kartu ketika pengguna sedang menggeser slider atau mengetik di kontrol form
      const onControl = Boolean(target?.closest("input, select, textarea"));
      if (e.buttons !== 0 || onControl) {
        resetTilt(tiltEl);
        return;
      }

      const rect = tiltEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const maxDeg = Number(tiltEl.dataset.tilt || "7");
      const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      const nx = px - 0.5;
      const ny = py - 0.5;

      const rx = (-ny * 2 * maxDeg).toFixed(2);
      const ry = (nx * 2 * maxDeg).toFixed(2);

      tiltEl.style.setProperty("--rx", `${rx}deg`);
      tiltEl.style.setProperty("--ry", `${ry}deg`);
      tiltEl.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      tiltEl.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
      tiltEl.setAttribute("data-tilting", "true");
    };

    const onLeaveAll = () => {
      resetTilt(activeTilt);
      activeTilt = null;
      resetSpot(activeSpot);
      activeSpot = null;
    };

    if (finePointer) {
      document.addEventListener("pointermove", onPointerMove, { passive: true });
      document.addEventListener("pointerleave", onLeaveAll);
      window.addEventListener("blur", onLeaveAll);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      mo.disconnect();
      window.removeEventListener("scroll", scheduleParallax);
      window.removeEventListener("resize", scheduleParallax);
      if (finePointer) {
        document.removeEventListener("pointermove", onPointerMove);
        document.removeEventListener("pointerleave", onLeaveAll);
        window.removeEventListener("blur", onLeaveAll);
      }
      resetTilt(activeTilt);
      resetSpot(activeSpot);
    };
  }, [pathname]);

  return null;
}
