import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDict } from "@/i18n/dict";
import { pageMetadata } from "@/lib/seo";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { HeroFragment } from "@/components/hero-fragment";
import { ShowcasePanel } from "@/components/showcase-panel";
import { ClosingCta } from "@/components/closing-cta";
import { MaskLayer } from "@/components/mask-layer";
import { Aurora } from "@/components/aurora";
import { SAMPLE_RESULTS } from "@/lib/samples";
import { metrics, score } from "@/lib/metrics";
import { OWNER } from "@/lib/site";
import { nf } from "@/lib/ui";

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

function Marked({ text, word }: { text: string; word: string }) {
  const i = text.indexOf(word);
  if (i < 0) return <p>{text}</p>;
  return (
    <p>
      {text.slice(0, i)}
      <mark>{word}</mark>
      {text.slice(i + word.length)}
    </p>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return pageMetadata(locale, "home");
}

export default async function LandingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const d = getDict(locale);
  const base = `/${locale}`;
  const n = nf(locale);

  const pothole = SAMPLE_RESULTS.pothole;
  const experiments = metrics.experiments.length;

  return (
    <>
      <SiteHeader locale={locale} variant="hero" active={undefined} />

      <main id="konten" tabIndex={-1}>
        {/* ================= hero ================= */}
        <section className="hero">
          <div className="hero__left">
            <Aurora tone="light" />
            <div className="hero__copy">
              <h1 className="hero__title" data-reveal>
                <span className="mask-line">
                  <span style={delay(40)}>{d.hero.titleA}</span>
                </span>
                <span className="mask-line">
                  <span style={delay(120)}>{d.hero.titleB}</span>
                </span>
              </h1>
              <p className="hero__sub" data-reveal style={delay(180)}>
                {d.hero.sub}
              </p>
              <div className="hero__actions" data-reveal style={delay(240)}>
                <Link className="btn" href={`${base}/demo`}>
                  {d.hero.primary}
                </Link>
                <Link className="tlink" href={`${base}/riset/metode`}>
                  {d.hero.secondary} <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>

            <div className="hero__strip" data-reveal data-parallax="-0.05" data-parallax-max="18" style={delay(320)}>
              {d.hero.strip.map((item) => {
                const color =
                  item.cls === "POT" ? "#a02c2c" : item.cls === "DEP" ? "#2456d6" : "#0f7360";
                return (
                  <Link
                    key={item.cls}
                    href={`${base}/demo`}
                    className="hero__thumb"
                    data-tilt="8"
                    data-tilt-tone="dark"
                  >
                    <img src={item.img} width={1024} height={768} alt={item.label} />
                    <span className="hero__thumbtag">
                      <i style={{ background: color }} aria-hidden="true" />
                      {item.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="hero__right">
            <img
              className="hero__bg"
              src="/img/newport-whitepit-lane-pot-hole.webp"
              width={1024}
              height={768}
              alt=""
              aria-hidden="true"
              data-parallax="0.22"
              data-parallax-max="46"
            />
            <div className="hero__scrim" aria-hidden="true" />
            <Aurora tone="dark" />
            <div className="hero__lane" aria-hidden="true" data-parallax="0.14" data-parallax-max="30">
              <i />
              <i />
              <i />
              <i />
              <i />
              <i />
            </div>
            <HeroFragment locale={locale} t={d.hero.frag} />
          </div>
        </section>

        {/* ================= showcase ================= */}
        <section className="showcase-band" aria-labelledby="workspace-title">
          <Aurora tone="dark" />
          <div className="shell">
            <div className="sechead" data-reveal>
              <h2 id="workspace-title">{d.showcase.title}</h2>
              <p>{d.showcase.body}</p>
            </div>
            <div data-reveal style={delay(110)}>
              <div className="showcase">
                <ShowcasePanel locale={locale} t={d.showcase} />
              </div>
            </div>
            <p className="underpanel" data-reveal style={delay(180)}>
              {d.showcase.under}
            </p>
          </div>
        </section>

        {/* ================= 5 kelas deformasi PDD2026 ================= */}
        <section className="classes-band" aria-labelledby="classes-title">
          <Aurora tone="light" />
          <div className="shell">
            <div className="sechead" data-reveal>
              <h2 id="classes-title">{d.classes.title}</h2>
              <p>{d.classes.body}</p>
            </div>

            <div className="classes-grid">
              <figure
                className="classes__media"
                data-reveal
                data-tilt="4"
                data-tilt-tone="dark"
                data-tilt-scale="sm"
                style={delay(80)}
              >
                <div className="classes__imgwrap">
                  <img
                    src="/img/newport-whitepit-lane-pot-hole.webp"
                    width={1024}
                    height={768}
                    alt={d.classes.photoCaption}
                    loading="lazy"
                    data-parallax="0.12"
                    data-parallax-max="24"
                  />
                </div>
                <figcaption className="classes__cap">
                  <strong>{d.classes.photoCaption}</strong>
                  <span>{d.classes.photoCredit}</span>
                </figcaption>
              </figure>

              <div>
                <ul className="classes__list">
                  {d.classes.items.map((it, i) => (
                    <li
                      className="classes__item"
                      key={it.code}
                      data-reveal
                      data-spot
                      style={delay(60 + i * 55)}
                    >
                      <span className="classes__bar" style={{ background: it.color }} aria-hidden="true" />
                      <div className="classes__body">
                        <div className="classes__top">
                          <b style={{ color: it.color }}>{it.code}</b>
                          <strong>{it.name}</strong>
                        </div>
                        <p>{it.desc}</p>
                      </div>
                    </li>
                  ))}
                </ul>
                <div style={{ marginTop: 22 }} data-reveal>
                  <Link className="btn" href={`${base}/demo`}>
                    {d.classes.cta} <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= four steps ================= */}
        <section className="steps" aria-labelledby="steps-title">
          {/* 1 — the photo arrives */}
          <div className="step">
            <h2 className="step__head" id="steps-title" data-reveal>
              {d.steps.title}
            </h2>
            <div
              className="step__card"
              data-reveal
              data-tilt="7"
              data-parallax="0.08"
              data-parallax-desktop="true"
              data-parallax-max="28"
              style={delay(80)}
            >
              <img
                src="/img/newport-whitepit-lane-pot-hole-3.webp"
                width={1024}
                height={768}
                alt="Foto lubang jalan di bawah matahari siang"
                loading="lazy"
              />
              <div className="step__cardbody">
                <strong>{d.steps.cards.inFile}</strong>
                <span>{d.steps.cards.inMeta}</span>
                <span>{d.steps.cards.inState}</span>
              </div>
            </div>
            <p className="step__clause" data-reveal style={delay(150)}>
              {d.steps.clauses[0]}
            </p>
          </div>

          {/* 2 — light check */}
          <div className="step">
            <div
              className="step__card"
              data-reveal
              data-tilt="7"
              data-parallax="-0.07"
              data-parallax-desktop="true"
              data-parallax-max="28"
              style={delay(80)}
            >
              <div className="stepcard__mask">
                <img
                  src="/img/newport-whitepit-lane-pot-hole-3.webp"
                  width={1024}
                  height={768}
                  alt="Foto yang sama sebelum diperiksa"
                  loading="lazy"
                />
                <div className="stepcard__meter" aria-hidden="true">
                  <i style={{ width: "74%" }} />
                </div>
              </div>
              <div className="step__cardbody">
                <div className="stepcard__rows">
                  <div>
                    <span>{d.steps.cards.lightLum}</span>
                    <b>0,74</b>
                  </div>
                  <div>
                    <span>{d.steps.cards.lightShadow}</span>
                    <b>18%</b>
                  </div>
                </div>
                <strong>{d.steps.cards.lightVerdict}</strong>
              </div>
            </div>
            <p className="step__clause" data-reveal style={delay(150)}>
              {d.steps.clauses[1]}
            </p>
          </div>

          {/* 3 — segmentation */}
          <div className="step">
            <div
              className="step__card"
              data-reveal
              data-tilt="7"
              data-parallax="0.08"
              data-parallax-desktop="true"
              data-parallax-max="28"
              style={delay(80)}
            >
              <div className="stepcard__mask">
                <img
                  src={pothole.image}
                  width={pothole.width}
                  height={pothole.height}
                  alt="Lubang dan retak buaya dengan mask segmentasi"
                  loading="lazy"
                />
                <div className="stepcard__scan" aria-hidden="true" />
                <MaskLayer
                  width={pothole.width}
                  height={pothole.height}
                  instances={pothole.instances}
                  opacity={0.42}
                  showBox={false}
                  showLabels={false}
                  locale={locale}
                />
              </div>
              <div className="step__cardbody">
                <strong>{d.steps.cards.segCount}</strong>
                <span>{d.steps.cards.segClasses}</span>
                <span>{d.steps.cards.segConf}</span>
              </div>
            </div>
            <p className="step__clause" data-reveal style={delay(150)}>
              {d.steps.clauses[2]}
            </p>
          </div>

          {/* 4 — report */}
          <div className="step">
            <div
              className="step__card"
              data-reveal
              data-tilt="7"
              data-parallax="-0.07"
              data-parallax-desktop="true"
              data-parallax-max="28"
              style={delay(80)}
            >
              <div className="step__cardbody" style={{ padding: "14px 13px 16px", gap: 9 }}>
                <span style={{ color: "var(--ink)", fontWeight: 600 }}>{d.steps.cards.repSeverity}</span>
                <strong style={{ fontSize: "1.5rem", letterSpacing: "-0.035em", lineHeight: 1, fontFamily: "var(--font-display)" }}>
                  {d.steps.cards.repWorst}
                </strong>
                <div className="stepcard__rows">
                  <div>
                    <span>{d.steps.cards.repArea}</span>
                    <b>2,1%</b>
                  </div>
                  <div>
                    <span>{d.steps.cards.repAction}</span>
                    <b>→</b>
                  </div>
                </div>
              </div>
            </div>
            <p className="step__clause" data-reveal style={delay(150)}>
              {d.steps.clauses[3]}
            </p>
          </div>
        </section>

        {/* ================= proof board ================= */}
        <section className="section" aria-labelledby="board-title">
          <div className="shell">
            <div className="board">
              <div className="tile tile--head" data-reveal data-tilt="3.5" data-tilt-tone="dark" data-tilt-scale="sm">
                <h2 id="board-title">{d.board.title}</h2>
                <p>{d.board.body}</p>
              </div>

              <div className="tile" data-reveal data-tilt="6" data-spot style={delay(60)}>
                <b data-countup={metrics.headline.images ?? 6332}>{n.format(metrics.headline.images ?? 6332)}</b>
                <span>{d.board.tiles.images}</span>
              </div>
              <div className="tile" data-reveal data-tilt="6" data-spot style={delay(110)}>
                <b data-countup={1}>1</b>
                <span>{d.board.tiles.countries}</span>
              </div>
              <div className="tile" data-reveal data-tilt="6" data-spot style={delay(160)}>
                <b data-countup={5}>5</b>
                <span>{d.board.tiles.classes}</span>
              </div>
              <div className="tile" data-reveal data-tilt="6" data-spot style={delay(60)}>
                <b data-countup={experiments}>{experiments}</b>
                <span>{d.board.tiles.experiments}</span>
              </div>
              <div className="tile" data-reveal data-tilt="6" data-spot style={delay(110)}>
                <b data-countup={2}>2</b>
                <span>{d.board.tiles.models}</span>
              </div>
              <div className="tile" data-reveal data-tilt="6" data-spot style={delay(160)}>
                <b data-countup={1}>1</b>
                <span>{d.board.tiles.perPhoto}</span>
              </div>
              <div className="tile tile--pending" data-reveal data-tilt="6" data-spot style={delay(210)}>
                <b>{score(metrics.headline.map50)}</b>
                <span>
                  {d.board.tiles.scoreboardLabel} · {d.board.tiles.scoreboard}
                </span>
              </div>
            </div>

            <div className="boardfoot" data-reveal>
              <p>{d.board.footnote}</p>
              <Link className="tlink" href={`${base}/riset/hasil`}>
                {d.board.link} <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </section>

        {/* ================= letter ================= */}
        <section className="section section--tight" aria-label={locale === "id" ? "Catatan penulis" : "Author's note"}>
          <div className="shell">
            <div className="letter" data-reveal>
              <div className="letter__avatar" aria-hidden="true">
                {OWNER.initials}
              </div>
              <p>{d.letter.p1}</p>
              <p>{d.letter.p2}</p>
              <Marked
                text={d.letter.p3}
                word={locale === "id" ? "tanda hubung" : "a dash"}
              />
              <p>{d.letter.p4}</p>
              <p>{d.letter.p5}</p>
              <p className="letter__sign">
                {d.letter.sign}
                <span className="letter__role">{d.letter.role}</span>
              </p>
            </div>
          </div>
        </section>

        {/* ================= closing ================= */}
        <ClosingCta locale={locale} t={d.closing} />
      </main>

      <SiteFooter locale={locale} />
    </>
  );
}
