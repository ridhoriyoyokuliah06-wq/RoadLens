import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { research } from "@/i18n/research";
import { pageMetadata } from "@/lib/seo";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ResearchNav } from "@/components/research-nav";
import { PhotoGallery } from "@/components/photo-gallery";
import { Aurora } from "@/components/aurora";

const delay = (ms: number) => ({ ["--delay" as string]: `${ms}ms` });

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return pageMetadata(locale, "batasan");
}

export default async function LimitsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const r = research[locale].limits;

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

          <ResearchNav locale={locale} active="batasan" />

          <div className="research">
            <article className="prose">
              <PhotoGallery locale={locale} name="batasan" />

              <h2 data-reveal>{r.scopeTitle}</h2>
              <ul>
                {r.scope.map((x, i) => (
                  <li key={x} data-reveal style={delay(i * 45)}>
                    {x}
                  </li>
                ))}
              </ul>

              <h2 data-reveal>{r.techTitle}</h2>
              <ul>
                {r.tech.map((x, i) => (
                  <li key={x} data-reveal style={delay(i * 45)}>
                    {x}
                  </li>
                ))}
              </ul>

              <h2 data-reveal>{r.nextTitle}</h2>
              <ol>
                {r.next.map((x, i) => (
                  <li key={x} data-reveal style={delay(i * 45)}>
                    {x}
                  </li>
                ))}
              </ol>

              <div className="callout" data-reveal>
                <h3>{locale === "id" ? "Catatan kebaruan" : "A note on novelty"}</h3>
                <p>{r.caveat}</p>
              </div>
            </article>

            <aside className="research__aside" data-reveal style={delay(120)}>
              <div className="statusline">
                <span className="dot" style={{ background: "var(--accent)" }} />
                <b>{locale === "id" ? "Prinsip" : "Principle"}</b>
              </div>
              <p style={{ color: "var(--muted)", lineHeight: 1.5, fontFamily: "var(--font-display), sans-serif" }}>
                {locale === "id"
                  ? "Setiap klaim di situs ini harus bisa ditelusuri ke data, berkas evaluasi, atau batasan yang disebut terbuka."
                  : "Every claim on this site has to trace back to data, an evaluation file, or an openly stated limitation."}
              </p>
            </aside>
          </div>
        </div>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
