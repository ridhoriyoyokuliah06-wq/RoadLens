import type { CSSProperties } from "react";
import type { Locale } from "@/i18n/config";
import { GALLERIES, type GalleryName } from "@/i18n/galleries";
import { PHOTOS } from "@/lib/photos";
import { SAMPLE_RESULTS } from "@/lib/samples";
import { MaskLayer } from "@/components/mask-layer";

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

/**
 * Real, openly licensed road photographs with captions and credits.
 * Items flagged `sample` additionally carry the stored example mask (labelled CONTOH).
 */
export function PhotoGallery({ locale, name }: { locale: Locale; name: GalleryName }) {
  const g = GALLERIES[locale][name];
  const quad = g.items.length === 4;
  const hasSample = g.items.some((i) => i.sample);
  const cls = ["gallery", quad ? "gallery--quad" : "", hasSample ? "gallery--mask" : ""]
    .filter(Boolean)
    .join(" ");

  return (
    <section className="galleryblock" aria-label={g.title}>
      <div className="galleryhead" data-reveal>
        <h2>{g.title}</h2>
        <p>{g.lead}</p>
      </div>
      <div className={cls}>
        {g.items.map((item, i) => {
          const p = PHOTOS[item.photo];
          const res = item.sample ? SAMPLE_RESULTS[item.sample] : null;
          return (
            <figure key={`${item.photo}-${i}`} data-reveal style={delay(60 + i * 70)}>
              <div className="gallery__media" data-tilt="6" data-tilt-tone="dark">
                <img
                  src={p.src}
                  width={p.width}
                  height={p.height}
                  alt={p.alt[locale]}
                  loading="lazy"
                  decoding="async"
                  data-parallax={!item.sample ? "0.11" : undefined}
                  data-parallax-max={!item.sample ? "22" : undefined}
                />
                {item.sample && res && (
                  <>
                    <MaskLayer
                      width={res.width}
                      height={res.height}
                      instances={res.instances}
                      opacity={0.42}
                      showBox={false}
                      showLabels={false}
                      locale={locale}
                    />
                    <span className="gallery__chip">{locale === "id" ? "CONTOH" : "EXAMPLE"}</span>
                  </>
                )}
              </div>
              <figcaption>
                <b>{item.title}</b>
                <span className="gallery__body">{item.body}</span>
                <span className="gallery__credit">{p.credit}</span>
              </figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
