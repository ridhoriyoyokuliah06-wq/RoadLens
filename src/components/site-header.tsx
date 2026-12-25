import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dict";
import { LangSwitch } from "./lang-switch";
import { MobileNav } from "./mobile-nav";
import { StickyHeaderFx } from "./sticky-header-fx";

type Props = {
  locale: Locale;
  variant?: "hero" | "solid";
  active?: "demo" | "riset" | "dataset" | "hasil" | "laporan" | "tentang";
};

export function SiteHeader({ locale, variant = "solid", active }: Props) {
  const d = getDict(locale).nav;
  const base = `/${locale}`;
  const headerId = "site-header";

  const items = [
    { href: `${base}/demo`, label: d.demo, active: active === "demo" },
    { href: `${base}/laporan`, label: d.reports, active: active === "laporan" },
    { href: `${base}/riset`, label: d.research, active: active === "riset" },
    { href: `${base}/riset/dataset`, label: d.dataset, active: active === "dataset" },
    { href: `${base}/riset/hasil`, label: d.results, active: active === "hasil" },
    { href: `${base}/tentang`, label: d.about, active: active === "tentang" },
  ];

  return (
    <>
      <header
        id={headerId}
        className={variant === "hero" ? "nav" : "nav nav--solid"}
        data-scrolled="false"
      >
        <div className="nav__brand">
          <Link href={base} className="wordmark" aria-label="RoadLens">
            <svg className="wordmark__mark" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <rect width="24" height="24" fill="#26251e" />
              <rect x="0" y="0" width="4" height="24" fill="#2456d6" />
              <rect x="10" y="3" width="3" height="5" fill="#e9e8e4" />
              <rect x="10" y="10" width="3" height="5" fill="#e9e8e4" />
              <rect x="10" y="17" width="3" height="4" fill="#e9e8e4" />
              <rect x="16" y="16" width="5" height="5" fill="#2456d6" />
            </svg>
            <span>
              RoadLens<em>.</em>
            </span>
          </Link>
          <nav className="nav__links" aria-label={d.mainLabel}>
            {items.map((it) => (
              <Link key={it.href} href={it.href} aria-current={it.active ? "page" : undefined}>
                {it.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="nav__right">
          <LangSwitch locale={locale} />
          <Link className="nav__cta" href={`${base}/demo`}>
            {d.cta} <span aria-hidden="true">→</span>
          </Link>
          <MobileNav
            items={items}
            cta={{ href: `${base}/demo`, label: d.cta }}
            labels={{
              menu: d.menu,
              open: d.menuOpen,
              close: d.menuClose,
              nav: d.mainLabel,
            }}
          />
        </div>
        <span className="nav__progress" aria-hidden="true" />
      </header>
      {variant === "solid" && <div className="nav__spacer" aria-hidden="true" />}
      <StickyHeaderFx headerId={headerId} />
    </>
  );
}
