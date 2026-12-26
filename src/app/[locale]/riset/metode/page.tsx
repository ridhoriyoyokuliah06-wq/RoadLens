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
  return pageMetadata(locale, "metode");
}

export default async function MethodPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const r = research[locale].method;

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

          <ResearchNav locale={locale} active="metode" />

          <article className="prose" style={{ maxWidth: 860 }}>
            <h2 data-reveal>{r.pipeTitle}</h2>
            <div className="pipe">
              {r.pipe.map((p, i) => (
                <div
                  className="pipe__row"
                  key={p.stage}
                  data-reveal
                  style={{ ["--delay" as string]: `${i * 70}ms` }}
                >
                  <span className="pipe__stage">{p.stage}</span>
                  <div className="pipe__body">
                    {p.items.map((it) => (
                      <span key={it} className={i === 2 ? "pipe__chip pipe__chip--accent" : "pipe__chip"}>
                        {it}
                      </span>
                    ))}
                    <i>{p.note}</i>
                  </div>
                </div>
              ))}
            </div>

            <PhotoGallery locale={locale} name="metode" />

            <h2 data-reveal>{r.archTitle}</h2>
            <p>{r.archBody}</p>
            <div className="archgrid">
              {r.archFacts.map(([k, v], i) => (
                <div
                  key={k}
                  className="archgrid__row"
                  data-reveal
                  style={{ ["--delay" as string]: `${i * 45}ms` }}
                >
                  <b>{k}</b>
                  <span>{v}</span>
                </div>
              ))}
            </div>

            <h2 data-reveal>{r.variantsTitle}</h2>
            <div className="tablewrap" data-reveal>
              <table className="dtable">
                <thead>
                  <tr>
                    {r.variantsHead.map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {r.variants.map((row) => (
                    <tr key={row[0]}>
                      <td>
                        <b>{row[0]}</b>
                      </td>
                      <td data-label={r.variantsHead[1]}>{row[1]}</td>
                      <td data-label={r.variantsHead[2]} style={{ color: "var(--muted)", minWidth: 240 }}>
                        {row[2]}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h2 data-reveal>{r.configTitle}</h2>
            <pre className="code" data-ui data-reveal>
              <code>{r.configCode}</code>
            </pre>
            <p style={{ color: "var(--muted)", fontSize: "0.9375rem" }}>{r.configNote}</p>

            <h2 data-reveal>{r.reproTitle}</h2>
            <ul>
              {r.reproPoints.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </article>
        </div>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
