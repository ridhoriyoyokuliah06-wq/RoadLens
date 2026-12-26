import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDict } from "@/i18n/dict";
import { readReports } from "@/lib/reports";
import { pageMetadata } from "@/lib/seo";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ReportsBoard } from "@/components/reports-board";
import { PhotoGallery } from "@/components/photo-gallery";
import { Aurora } from "@/components/aurora";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return pageMetadata(locale, "laporan");
}

export default async function ReportsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = getDict(locale);
  const initial = await readReports().catch(() => []);

  return (
    <>
      <SiteHeader locale={locale} active="laporan" />
      <main id="konten" tabIndex={-1}>
        <div className="shell">
          <div className="pagehead">
            <Aurora tone="subtle" parallax={false} />
            <h1 data-reveal>{d.report.pageTitle}</h1>
            <p data-reveal>{d.report.pageLede}</p>
          </div>
          <div style={{ paddingBottom: "clamp(48px, 6vw, 80px)" }}>
            <ReportsBoard locale={locale} t={d.report} initial={initial} />
          </div>
          <div style={{ paddingBottom: "clamp(64px, 8vw, 120px)" }}>
            <PhotoGallery locale={locale} name="hub" />
          </div>
        </div>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
