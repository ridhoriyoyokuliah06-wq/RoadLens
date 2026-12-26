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
import { metrics, score } from "@/lib/metrics";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return pageMetadata(locale, "eksperimen");
}

export default async function ExperimentsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const r = research[locale].experiments;
  const rows = metrics.experiments;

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

          <ResearchNav locale={locale} active="eksperimen" />

          <article className="prose" style={{ maxWidth: 860 }}>
            <h2 data-reveal>{r.designTitle}</h2>
            <p>{r.designBody}</p>

            <h2 data-reveal>{r.whyTitle}</h2>
            <div className="whylist">
              {r.why.map(([code, text], i) => (
                <div
                  key={code}
                  className="whylist__row"
                  data-reveal
                  style={{ ["--delay" as string]: `${i * 50}ms` }}
                >
                  <b>{code}</b>
                  <span>{text}</span>
                </div>
              ))}
            </div>

            <h2 data-reveal>{r.tableTitle}</h2>
            <div className="tablewrap" data-reveal>
              <table className="dtable">
                <thead>
                  <tr>
                    {r.tableHead.map((h, i) => (
                      <th key={h} className={i >= 2 ? "num" : undefined}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <b>{row.id}</b>
                      </td>
                      <td style={{ whiteSpace: "normal", minWidth: 220 }}>
                        <b>{row.name[locale]}</b>
                        <br />
                        <span style={{ color: "#494740", fontSize: "0.8125rem" }}>{row.detail[locale]}</span>
                      </td>
                      <td className="num" data-label={r.tableHead[2]}>{score(row.map50, 3)}</td>
                      <td className="num" data-label={r.tableHead[3]}>{score(row.map5095, 3)}</td>
                      <td className="num" data-label={r.tableHead[4]}>{score(row.precision, 3)}</td>
                      <td className="num" data-label={r.tableHead[5]}>{score(row.recall, 3)}</td>
                      <td className="num" data-label={r.tableHead[6]}>{score(row.miou, 3)}</td>
                      <td className="num" data-label={r.tableHead[7]}>{row.latency === null ? "—" : `${score(row.latency, 0)} ms`}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="statusline" data-reveal>
              <span className="dot" style={{ background: "var(--d20)" }} />
              <span>{r.pendingNote}</span>
            </div>

            <h2 data-reveal>{r.failureTitle}</h2>
            <p>{r.failureBody}</p>
            <div className="faillist">
              {r.failures.map(([name, why], i) => (
                <div
                  key={name}
                  className="faillist__row"
                  data-reveal
                  style={{ ["--delay" as string]: `${i * 60}ms` }}
                >
                  <b>{name}</b>
                  <span>{why}</span>
                </div>
              ))}
            </div>

            <PhotoGallery locale={locale} name="eksperimen" />
          </article>
        </div>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
