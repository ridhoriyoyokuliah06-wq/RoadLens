import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dict";
import { LangSwitch } from "./lang-switch";
import { MobileNav } from "./mobile-nav";

type Props = {
  locale: Locale;
  variant?: "hero" | "solid";
  active?: "demo" | "riset" | "dataset" | "hasil" | "laporan" | "tentang";
};

export function SiteHeader({ locale, variant = "solid", active }: Props) {
  const d = getDict(locale).nav;
  const base = `/${locale}`;

  const items = [
    { href: `${base}/demo`, label: d.demo, active: active === "demo" },
    { href: `${base}/laporan`, label: d.reports, active: active === "laporan" },
    { href: `${base}/riset`, label: d.research, active: active === "riset" },
    { href: `${base}/riset/dataset`, label: d.dataset, active: active === "dataset" },
    { href: `${base}/riset/hasil`, label: d.results, active: active === "hasil" },
    { href: `${base}/tentang`, label: d.about, active: active === "tentang" },
  ];

  return (
    <header className={variant === "hero" ? "nav" : "nav nav--solid"}>
      <div className="nav__brand">
        <Link href={base} className="wordmark" aria-label="RoadLens">
          RoadLens<span>.</span>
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
    </header>
  );
}
