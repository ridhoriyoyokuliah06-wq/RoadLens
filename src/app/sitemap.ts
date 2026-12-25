import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { PAGE_PATHS, type PageKey } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

const PAGES: PageKey[] = [
  "home",
  "demo",
  "riset",
  "dataset",
  "metode",
  "eksperimen",
  "hasil",
  "batasan",
  "tentang",
  "laporan",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];
  const lastModified = new Date();

  for (const locale of locales) {
    for (const page of PAGES) {
      const suffix = PAGE_PATHS[page];
      entries.push({
        url: `${SITE_URL}/${locale}${suffix}`,
        lastModified,
        changeFrequency: page === "hasil" || page === "demo" ? "weekly" : "monthly",
        priority: page === "home" ? 1 : page === "demo" ? 0.9 : 0.7,
        alternates: {
          languages: {
            id: `${SITE_URL}/id${suffix}`,
            en: `${SITE_URL}/en${suffix}`,
            "x-default": `${SITE_URL}/id${suffix}`,
          },
        },
      });
    }
  }

  return entries;
}
