"use client";

import { useState } from "react";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dict";
import { SAMPLE_RESULTS } from "@/lib/samples";
import { dec, variantOf } from "@/lib/ui";
import { MaskLayer } from "@/components/mask-layer";

export function HeroFragment({ locale, t }: { locale: Locale; t: Dict["hero"]["frag"] }) {
  const [threshold, setThreshold] = useState(0.66);
  const [showBox, setShowBox] = useState(false);

  const sample = variantOf(SAMPLE_RESULTS.pothole, "improved");
  const shown = sample.instances.filter((d) => d.conf >= threshold);
  const classes = new Set(shown.map((d) => d.cls)).size;

  return (
    <div className="frag" data-ui data-tilt="3.5" data-tilt-tone="dark" data-tilt-scale="sm">
      <div className="frag__stage">
        <img
          src={sample.image}
          width={sample.width}
          height={sample.height}
          alt="Lubang jalan dan retak buaya di sekelilingnya pada siang cerah"
          fetchPriority="high"
        />
        <div className="frag__scan" aria-hidden="true" />
        <MaskLayer
          width={sample.width}
          height={sample.height}
          instances={shown}
          opacity={0.36}
          showBox={showBox}
          showLabels={false}
          locale={locale}
        />
        <div className="frag__hud">
          <span>
            <i className="frag__pulse" aria-hidden="true" />
            {t.sample}
          </span>
          <span>{sample.meta.ms} ms</span>
        </div>
      </div>

      <div className="frag__rows">
        <div className="frag__row">
          <span>{t.threshold}</span>
          <span className="frag__val">{dec(threshold, 2, locale)}</span>
        </div>
        <input
          className="range"
          type="range"
          min={0.3}
          max={0.95}
          step={0.01}
          value={threshold}
          onChange={(e) => setThreshold(Number(e.target.value))}
          aria-label={t.threshold}
        />

        <div className="frag__row">
          <span>{t.show}</span>
          <div className="seg" role="group" aria-label={t.show}>
            <button type="button" data-on={!showBox} onClick={() => setShowBox(false)}>
              {t.mask}
            </button>
            <button type="button" data-on={showBox} onClick={() => setShowBox(true)}>
              {t.box}
            </button>
          </div>
        </div>

        <div className="frag__row">
          <span>{t.classes}</span>
          <span className="frag__val">
            {classes} / 5
          </span>
        </div>

        <div className="frag__count">
          <b>{shown.length}</b>
          <span>
            {t.detected}
            <br />
            {t.instances}
          </span>
        </div>
        <p className="frag__hint">{t.hint}</p>
      </div>
    </div>
  );
}
