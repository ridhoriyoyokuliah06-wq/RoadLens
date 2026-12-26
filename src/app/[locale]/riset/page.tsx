import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDict } from "@/i18n/dict";
import { research } from "@/i18n/research";
import { pageMetadata } from "@/lib/seo";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ResearchNav } from "@/components/research-nav";
import { PhotoGallery } from "@/components/photo-gallery";
import { Aurora } from "@/components/aurora";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return pageMetadata(locale, "riset");
}

export default async function ResearchHub({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const d = getDict(locale);
  const r = research[locale].hub;
  const base = `/${locale}`;

  return (
    <>
      <SiteHeader locale={locale} active="riset" />
      <main id="konten" tabIndex={-1}>
        <div className="shell">
          <div className="pagehead">
            <Aurora tone="subtle" parallax={false} />
            <h1 data-reveal>{r.title}</h1>
            <p data-reveal>{r.lede}</p>
          </div>

          <ResearchNav locale={locale} active="" />

          <div className="callout" data-reveal>
            <h3>{r.questionLabel}</h3>
            <p>{r.question}</p>
          </div>

          <div className="hub" style={{ marginTop: 32 }}>
            {r.cards.map((c, i) => (
              <Link
                key={c.href}
                href={`${base}${c.href}`}
                className="hubcard"
                data-reveal
                data-tilt="5"
                data-spot
                style={{ ["--delay" as string]: `${i * 60}ms` }}
              >
                <h3>{c.title}</h3>
                <p>{c.blurb}</p>
                <span className="hubcard__meta">{c.meta}</span>
                <span className="hubcard__go">
                  {locale === "id" ? "Buka bagian" : "Open section"} <span aria-hidden="true">→</span>
                </span>
              </Link>
            ))}
          </div>

          <div className="section section--tight">
            <PhotoGallery locale={locale} name="hub" />
          </div>

          <section className="section section--tight" style={{ paddingTop: 0 }}>
            <h2 style={{ fontSize: "2rem", maxWidth: "18ch", marginBottom: 24 }} data-reveal>
              {r.loopTitle}
            </h2>
            <div className="loop">
              {r.loop.map(([title, body], i) => (
                <div
                  className="loop__row"
                  key={title}
                  data-reveal
                  style={{ ["--delay" as string]: `${i * 60}ms` }}
                >
                  <b>{title}</b>
                  <span>{body}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
