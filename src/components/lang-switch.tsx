"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, type Locale, localeLabel, localeName } from "@/i18n/config";

export function LangSwitch({ locale }: { locale: Locale }) {
  const pathname = usePathname() || `/${locale}`;
  const rest = pathname.replace(/^\/(id|en)(?=\/|$)/, "");

  return (
    <span className="lang" role="group" aria-label="Bahasa / Language">
      {locales.map((l, i) => (
        <span key={l} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          {i > 0 && <span className="lang__sep">/</span>}
          <Link
            href={`/${l}${rest}`}
            data-on={l === locale}
            aria-current={l === locale ? "true" : undefined}
            title={localeName[l]}
            hrefLang={l}
          >
            {localeLabel[l]}
          </Link>
        </span>
      ))}
    </span>
  );
}
