import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDict } from "@/i18n/dict";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Workspace } from "@/components/workspace";
import { IS_LIVE } from "@/lib/model";
import { pageMetadata } from "@/lib/seo";

/**
 * Dirender per permintaan agar status LIVE selalu mengikuti MODEL_ENDPOINT saat server berjalan
 * (bukan nilai yang terkunci saat `next build`).
 */
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return pageMetadata(locale, "demo");
}

export default async function DemoPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = getDict(locale);

  return (
    <>
      <SiteHeader locale={locale} active="demo" />
      <main id="konten" tabIndex={-1}>
        <div className="shell">
          <div className="pagehead">
            <h1 data-reveal>{d.demo.title}</h1>
            <p data-reveal>{d.demo.lede}</p>
          </div>
          <div style={{ paddingBottom: "clamp(64px, 8vw, 120px)" }}>
            {/* IS_LIVE dihitung di server: MODEL_ENDPOINT tanpa awalan NEXT_PUBLIC_ tidak ada di bundel klien. */}
            <Workspace locale={locale} t={d.demo} extra={d.workspace} reportDict={d.report} live={IS_LIVE} />
          </div>
        </div>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
