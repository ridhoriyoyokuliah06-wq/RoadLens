import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDict } from "@/i18n/dict";
import { CONTACT_EMAIL } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { PhotoGallery } from "@/components/photo-gallery";

const delay = (ms: number) => ({ ["--delay" as string]: `${ms}ms` });

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return pageMetadata(locale, "tentang");
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = getDict(locale);
  const a = d.about;

  return (
    <>
      <SiteHeader locale={locale} active="tentang" />
      <main id="konten" tabIndex={-1}>
        <div className="shell">
          <div className="pagehead">
            <h1 data-reveal>{a.title}</h1>
            <p data-reveal>{a.lede}</p>
          </div>

          <div className="research">
            <article className="prose">
              <h2 data-reveal>{a.scopeTitle}</h2>
              <p>{a.scopeBody}</p>

              <h2 data-reveal>{a.limitsTitle}</h2>
              <ul>
                {a.limits.map((x, i) => (
                  <li key={x} data-reveal style={delay(i * 45)}>
                    {x}
                  </li>
                ))}
              </ul>

              <h2 data-reveal>{a.stackTitle}</h2>
              <div className="tablewrap" data-reveal>
                <table className="dtable">
                  <tbody>
                    {a.stack.map(([k, v]) => (
                      <tr key={k}>
                        <td>
                          <b>{k}</b>
                        </td>
                        <td style={{ color: "var(--muted)" }}>{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h2 data-reveal>{a.timelineTitle}</h2>
              <div className="whylist">
                {a.timeline.map(([k, v], i) => (
                  <div key={k} className="whylist__row" data-reveal style={delay(i * 50)}>
                    <b>{k}</b>
                    <span>{v}</span>
                  </div>
                ))}
              </div>

              <PhotoGallery locale={locale} name="tentang" />

              <h2 data-reveal>{a.contactTitle}</h2>
              <p>{a.contactBody}</p>
              <p data-reveal>
                <a href={`mailto:${CONTACT_EMAIL}`} className="btn">
                  {a.contactAction}
                </a>
              </p>

              <h2 data-reveal>{a.citeTitle}</h2>
              <blockquote data-reveal>{a.citeBody}</blockquote>
            </article>

            <aside className="research__aside" data-reveal style={delay(120)}>
              <div className="statusline">
                <span className="dot" style={{ background: "var(--d10)" }} />
                <b>{locale === "id" ? "Identitas" : "Identity"}</b>
              </div>
              <p style={{ color: "var(--muted)", lineHeight: 1.5, fontFamily: "var(--font-display), sans-serif" }}>
                {locale === "id"
                  ? "Nama penulis, pembimbing, dan institusi dicantumkan pada poster dan lembar pengesahan tugas akhir. Ganti teks ini di berkas kamus sebelum sidang."
                  : "Author, supervisor, and institution belong on the poster and the thesis approval sheet. Replace this text in the dictionary file before the defence."}
              </p>
            </aside>
          </div>
        </div>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
