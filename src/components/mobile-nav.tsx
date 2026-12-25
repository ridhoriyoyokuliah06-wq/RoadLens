"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export type MobileNavItem = {
  href: string;
  label: string;
  active?: boolean;
};

type Props = {
  items: MobileNavItem[];
  cta: { href: string; label: string };
  labels: {
    menu: string;
    open: string;
    close: string;
    nav: string;
  };
};

/**
 * Menu navigasi khusus layar <= 900px.
 * Bisa dibuka/tutup lewat tombol, ditutup dengan Esc, klik di luar, atau saat pindah rute.
 */
export function MobileNav({ items, cta, labels }: Props) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const panelId = useId();
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const firstLinkRef = useRef<HTMLAnchorElement | null>(null);

  /* tutup otomatis saat rute berubah */
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  /* Esc & klik di luar */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    const onPointer = (e: MouseEvent | TouchEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("touchstart", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("touchstart", onPointer);
    };
  }, [open]);

  /* fokus tautan pertama saat panel dibuka */
  useEffect(() => {
    if (open) firstLinkRef.current?.focus();
  }, [open]);

  return (
    <div className="mnav" ref={wrapRef}>
      <button
        ref={btnRef}
        type="button"
        className="mnav__btn"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? labels.close : labels.open}
        onClick={() => setOpen((v) => !v)}
      >
        <svg className="mnav__icon" viewBox="0 0 20 14" width="18" height="12" aria-hidden="true">
          {open ? (
            <>
              <line x1="3" y1="1" x2="17" y2="13" stroke="currentColor" strokeWidth="2.2" />
              <line x1="17" y1="1" x2="3" y2="13" stroke="currentColor" strokeWidth="2.2" />
            </>
          ) : (
            <>
              <line x1="0" y1="2" x2="20" y2="2" stroke="currentColor" strokeWidth="2.2" />
              <line x1="0" y1="7" x2="20" y2="7" stroke="currentColor" strokeWidth="2.2" />
              <line x1="0" y1="12" x2="20" y2="12" stroke="currentColor" strokeWidth="2.2" />
            </>
          )}
        </svg>
        <span>{labels.menu}</span>
      </button>

      {open && (
        <nav id={panelId} className="mnav__panel" aria-label={labels.nav} data-ui>
          <ul>
            {items.map((it, idx) => (
              <li key={it.href}>
                <Link
                  ref={idx === 0 ? firstLinkRef : undefined}
                  href={it.href}
                  aria-current={it.active ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {it.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link href={cta.href} className="mnav__cta" onClick={() => setOpen(false)}>
            {cta.label} <span aria-hidden="true">→</span>
          </Link>
        </nav>
      )}
    </div>
  );
}
