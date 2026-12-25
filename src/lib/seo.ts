import type { Metadata } from "next";
import type { Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dict";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export type PageKey =
  | "home"
  | "demo"
  | "riset"
  | "dataset"
  | "metode"
  | "eksperimen"
  | "hasil"
  | "batasan"
  | "tentang"
  | "laporan";

export const PAGE_PATHS: Record<PageKey, string> = {
  home: "",
  demo: "/demo",
  riset: "/riset",
  dataset: "/riset/dataset",
  metode: "/riset/metode",
  eksperimen: "/riset/eksperimen",
  hasil: "/riset/hasil",
  batasan: "/riset/batasan",
  tentang: "/tentang",
  laporan: "/laporan",
};

/** Metadata SEO unik per halaman & locale: title, description, canonical, hreflang, OG, Twitter. */
export function pageMetadata(locale: Locale, page: PageKey): Metadata {
  const m = getDict(locale).pageMeta[page];
  const suffix = PAGE_PATHS[page];
  const canonical = `/${locale}${suffix}`;
  const url = `${SITE_URL}${canonical}`;

  return {
    title: m.title,
    description: m.description,
    alternates: {
      canonical,
      languages: {
        id: `/id${suffix}`,
        en: `/en${suffix}`,
        "x-default": `/id${suffix}`,
      },
    },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: locale === "id" ? "id_ID" : "en_US",
      alternateLocale: locale === "id" ? ["en_US"] : ["id_ID"],
      title: m.title,
      description: m.description,
      url,
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: `${SITE_NAME} — ${m.title}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: m.title,
      description: m.description,
      images: ["/opengraph-image"],
    },
  };
}
