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
import { metrics, score, int } from "@/lib/metrics";
import { CLASS_META } from "@/lib/samples";
import type { DamageClass } from "@/lib/types";

const CLASSES: DamageClass[] = ["DEP", "RUT", "UPH", "POT", "PAT"];
const delay = (ms: number) => ({ ["--delay" as string]: `${ms}ms` });

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return pageMetadata(locale, "hasil");
}

export default async function ResultsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const r = research[locale].results;
  const h = metrics.headline;

  return (
    <>
      <SiteHeader locale={locale} active="hasil" />
      <main id="konten" tabIndex={-1}>
        <div className="shell">
          <div className="pagehead">
            <Aurora tone="subtle" parallax={false} />
            <h1 data-reveal>{r.title}</h1>
            <p data-reveal>{r.lede}</p>
          </div>

          <ResearchNav locale={locale} active="hasil" />

          <div className="research">
            <article className="prose">
              <div className="metrics" data-reveal>
                <div className="metric metric--accent" data-tilt="6" data-tilt-tone="dark">
                  <b>{score(h.map50)}</b>
                  <span>mAP50 (mask)</span>
                </div>
                <div className="metric" data-tilt="6" data-spot>
                  <b>{score(h.miou)}</b>
                  <span>mIoU (mask)</span>
                </div>
                <div className="metric" data-tilt="6" data-spot>
                  <b>{h.latency === null ? "—" : `${score(h.latency, 0)} ms`}</b>
                  <span>{locale === "id" ? "Latensi per citra" : "Latency per image"}</span>
                </div>
                <div className="metric" data-tilt="6" data-spot>
                  <b>{int(h.images)}</b>
                  <span>{locale === "id" ? "Citra pada dataset" : "Images in the dataset"}</span>
                </div>
              </div>

              <h2 data-reveal>{r.boardTitle}</h2>
              <div className="tablewrap" data-reveal>
                <table className="dtable">
                  <thead>
                    <tr>
                      {r.boardHead.map((x) => (
                        <th key={x}>{x}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {r.boardRows.map(([name, meaning]) => (
                      <tr key={name}>
                        <td>
                          <b>{name}</b>
                        </td>
                        <td data-label={r.boardHead[1]}>
                          {name === "mAP50" ? score(h.map50) : name === "mIoU" ? score(h.miou) : "—"}
                        </td>
                        <td data-label={r.boardHead[2]} style={{ color: "var(--muted)", minWidth: 240 }}>
                          {meaning}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="statusline" data-reveal>
                <span className="dot" style={{ background: "var(--d20)" }} />
                <span>{r.statusNote}</span>
              </div>

              <PhotoGallery locale={locale} name="hasil" />

              <h2 data-reveal>{r.perClassTitle}</h2>
              <p>{r.perClassBody}</p>
              <div className="tablewrap" data-reveal>
                <table className="dtable">
                  <thead>
                    <tr>
                      {r.perClassHead.map((x, i) => (
                        <th key={x} className={i >= 2 ? "num" : undefined}>
                          {x}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {CLASSES.map((c) => (
                      <tr key={c}>
                        <td>
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                            <i style={{ width: 9, height: 9, background: CLASS_META[c].color, display: "block" }} />
                            <b>{c}</b>
                          </span>
                        </td>
                        <td>{CLASS_META[c][locale]}</td>
                        <td className="num" data-label={r.perClassHead[2]}>—</td>
                        <td className="num" data-label={r.perClassHead[3]}>—</td>
                        <td className="num" data-label={r.perClassHead[4]}>—</td>
                        <td className="num" data-label={r.perClassHead[5]}>—</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h2 data-reveal>{r.latencyTitle}</h2>
              <p>{r.latencyBody}</p>
              <div className="tablewrap" data-reveal>
                <table className="dtable">
                  <thead>
                    <tr>
                      {r.latencyHead.map((x, i) => (
                        <th key={x} className={i === 1 ? "num" : undefined}>
                          {x}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {r.latencyRows.map((row) => (
                      <tr key={row[0]}>
                        <td>
                          <b>{row[0]}</b>
                        </td>
                        <td className="num" data-label={r.latencyHead[1]}>{row[1]}</td>
                        <td data-label={r.latencyHead[2]} style={{ color: "var(--muted)" }}>{row[2]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h2 data-reveal>{r.calTitle}</h2>
              <div className="whylist">
                {r.cal.map(([name, text], i) => (
                  <div key={name} className="whylist__row" data-reveal style={delay(i * 50)}>
                    <b>{name}</b>
                    <span>{text}</span>
                  </div>
                ))}
              </div>
            </article>

            <aside className="research__aside" data-reveal style={delay(120)}>
              <div className="statusline">
                <span className="dot" style={{ background: "var(--d20)" }} />
                <b>{locale === "id" ? "Status evaluasi" : "Evaluation status"}</b>
              </div>
              <p style={{ color: "#494740", lineHeight: 1.5, fontFamily: "var(--font-display), sans-serif" }}>
                {r.statusNote}
              </p>

              <h3>{locale === "id" ? "Cara membaca" : "How to read"}</h3>
              <dl>
                {r.boardRows.map(([name, meaning]) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd style={{ fontFamily: "var(--font-text), serif", fontSize: "0.9375rem", lineHeight: 1.45, marginBottom: 0 }}>
                      {meaning}
                    </dd>
                  </div>
                ))}
              </dl>

              <h3>{locale === "id" ? "Kelas kerusakan" : "Damage classes"}</h3>
              <dl>
                {CLASSES.map((c) => (
                  <div key={c} style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                    <dt style={{ display: "inline-flex", alignItems: "center", gap: 7, flex: "none" }}>
                      <i style={{ width: 9, height: 9, background: CLASS_META[c].color, display: "block" }} />
                      {c}
                    </dt>
                    <dd style={{ marginBottom: 0 }}>{CLASS_META[c][locale]}</dd>
                  </div>
                ))}
              </dl>
            </aside>
          </div>
        </div>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
