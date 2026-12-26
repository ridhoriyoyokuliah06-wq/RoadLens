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

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return pageMetadata(locale, "dataset");
}

export default async function DatasetPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const r = research[locale].dataset;

  return (
    <>
      <SiteHeader locale={locale} active="dataset" />
      <main id="konten" tabIndex={-1}>
        <div className="shell">
          <div className="pagehead">
            <Aurora tone="subtle" parallax={false} />
            <h1 data-reveal>{r.title}</h1>
            <p data-reveal>{r.lede}</p>
          </div>

          <ResearchNav locale={locale} active="dataset" />

          <div className="research">
            <article className="prose">
              <div className="metrics" data-reveal>
                {r.facts.map((f) => (
                  <div className="metric" key={f.l} data-tilt="6" data-spot>
                    <b>{f.v}</b>
                    <span>{f.l}</span>
                  </div>
                ))}
              </div>

              <h2 data-reveal>{r.sourceTitle}</h2>
              <p>{r.sourceBody}</p>

              <div className="callout callout--warn" data-reveal>
                <h3>{locale === "id" ? "Perhatikan" : "Note"}</h3>
                <p>{r.sourceNote}</p>
              </div>

              <h2 data-reveal>{r.annotationTitle}</h2>
              <p>{r.annotationBody}</p>
              <p style={{ color: "var(--muted)", fontSize: "0.9375rem" }}>{r.annotationNote}</p>

              <h2 data-reveal>{r.protocolTitle}</h2>
              <p>{r.protocolBody}</p>
              <div className="tablewrap" data-reveal>
                <table className="dtable">
                  <thead>
                    <tr>
                      {r.protocolHead.map((h) => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {r.protocolRows.map((row) => (
                      <tr key={row[0]}>
                        <td>
                          <b>{row[0]}</b>
                        </td>
                        <td data-label={r.protocolHead[1]}>{row[1]}</td>
                        <td data-label={r.protocolHead[2]} style={{ color: "var(--muted)" }}>
                          {row[2]}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p style={{ color: "var(--muted)", fontSize: "0.9375rem" }}>{r.protocolNote}</p>

              <h2 data-reveal>{r.splitTitle}</h2>
              <p>{r.splitBody}</p>
              <ul>
                {r.splitPoints.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>

              <h2 data-reveal>{r.localTitle}</h2>
              <p>{r.localBody}</p>

              <PhotoGallery locale={locale} name="dataset" />
            </article>

            <aside className="research__aside" data-reveal style={{ ["--delay" as string]: "120ms" }}>
              <div className="statusline">
                <span className="dot" style={{ background: "var(--d20)" }} />
                <b>{locale === "id" ? "Status data" : "Data status"}</b>
              </div>
              <p style={{ color: "var(--muted)", lineHeight: 1.5, fontFamily: "var(--font-display), sans-serif" }}>
                {r.pendingNote}
              </p>
              <div className="gallery__credit" style={{ fontFamily: "var(--font-display), sans-serif" }}>
                {locale === "id"
                  ? "Semua foto berlisensi terbuka; kredit di bawah tiap gambar."
                  : "All photos are openly licensed; credits sit under each image."}
              </div>
            </aside>
          </div>
        </div>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
