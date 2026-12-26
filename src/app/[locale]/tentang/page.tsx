import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDict } from "@/i18n/dict";
import {
  AUTHORITY_EMAIL,
  AUTHORITY_NAME,
  AUTHORITY_NATIONAL_EMAIL,
  AUTHORITY_WA,
  CONTACT_EMAIL,
  OWNER,
} from "@/lib/site";
import { pageMetadata } from "@/lib/seo";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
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
            <Aurora tone="subtle" parallax={false} />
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
                <b>{locale === "id" ? "Identitas tim" : "Team identity"}</b>
              </div>
              <dl>
                <div>
                  <dt>{locale === "id" ? "Tim penulis" : "Author team"}</dt>
                  <dd>{OWNER.author}</dd>
                </div>
                <div>
                  <dt>{locale === "id" ? "Dosen pembimbing" : "Supervisor"}</dt>
                  <dd>{OWNER.supervisor}</dd>
                </div>
                <div>
                  <dt>{locale === "id" ? "Institusi" : "Institution"}</dt>
                  <dd>
                    {OWNER.institution}
                    <br />
                    {OWNER.faculty} · {OWNER.program}
                  </dd>
                </div>
                <div>
                  <dt>{locale === "id" ? "Surel kontak" : "Contact email"}</dt>
                  <dd>
                    <a href={`mailto:${CONTACT_EMAIL}`} style={{ textDecoration: "underline", textUnderlineOffset: 2 }}>
                      {CONTACT_EMAIL}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt>{locale === "id" ? "Rujukan laporan (Lampung)" : "Reporting authority (Lampung)"}</dt>
                  <dd>
                    {AUTHORITY_NAME}
                    <br />
                    <a href={`mailto:${AUTHORITY_EMAIL}`} style={{ textDecoration: "underline", textUnderlineOffset: 2 }}>
                      {AUTHORITY_EMAIL}
                    </a>
                    <br />
                    WA Pemprov: <a href={`https://wa.me/${AUTHORITY_WA}`} target="_blank" rel="noreferrer noopener" style={{ textDecoration: "underline", textUnderlineOffset: 2 }}>08117905000</a>
                    <br />
                    {locale === "id" ? "Jalan nasional (BPJN): " : "National roads (BPJN): "}
                    <a href={`mailto:${AUTHORITY_NATIONAL_EMAIL}`} style={{ textDecoration: "underline", textUnderlineOffset: 2 }}>
                      {AUTHORITY_NATIONAL_EMAIL}
                    </a>
                  </dd>
                </div>
              </dl>
            </aside>
          </div>
        </div>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
