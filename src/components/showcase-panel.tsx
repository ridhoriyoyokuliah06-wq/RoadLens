"use client";

import { useState } from "react";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dict";
import { CLASS_META, SAMPLE_RESULTS } from "@/lib/samples";
import type { DamageClass } from "@/lib/types";
import { CLASS_ORDER, dec, filterInstances, variantOf } from "@/lib/ui";
import { MaskLayer } from "@/components/mask-layer";

type Variant = "baseline" | "improved";

export function ShowcasePanel({ locale, t }: { locale: Locale; t: Dict["showcase"] }) {
  const [variant, setVariant] = useState<Variant>("improved");
  const [threshold, setThreshold] = useState(0.55);
  const [opacity, setOpacity] = useState(0.34);
  const [showBox, setShowBox] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [enabled, setEnabled] = useState<Record<DamageClass, boolean>>({
    DEP: true,
    RUT: true,
    UPH: true,
    POT: true,
    PAT: true,
  });
  const [hover, setHover] = useState<string | null>(null);

  const base = variantOf(SAMPLE_RESULTS.alligator, variant);
  const shown = filterInstances(base.instances, threshold, enabled);
  const counts = CLASS_ORDER.reduce<Record<DamageClass, number>>(
    (acc, c) => {
      acc[c] = base.instances.filter((d) => d.cls === c && d.conf >= threshold).length;
      return acc;
    },
    { DEP: 0, RUT: 0, UPH: 0, POT: 0, PAT: 0 },
  );

  return (
    <div className="stagepanel" data-ui>
      <div className="stagepanel__view">
        <span className="stagepanel__tag">
          {t.panelTag} · {base.meta.model}
        </span>
        <div className="canvasbox">
          <img
            src={base.image}
            width={base.width}
            height={base.height}
            alt="Retak buaya pada aspal tua di bawah cahaya siang"
            loading="lazy"
          />
          <MaskLayer
            width={base.width}
            height={base.height}
            instances={shown}
            opacity={opacity}
            showBox={showBox}
            showLabels={showLabels}
            locale={locale}
            activeId={hover}
            onHover={setHover}
          />
        </div>
      </div>

      <div className="stagepanel__ctrl">
        <div className="ctrlrow">
          <span>{t.model}</span>
          <div className="seg" role="group" aria-label={t.model}>
            <button type="button" data-on={variant === "baseline"} onClick={() => setVariant("baseline")}>
              {t.modelBase}
            </button>
            <button type="button" data-on={variant === "improved"} onClick={() => setVariant("improved")}>
              {t.modelImproved}
            </button>
          </div>
        </div>

        <div className="ctrlrow ctrlrow--stack">
          <span>
            {t.threshold} <b className="ctrlrow__val">{dec(threshold, 2, locale)}</b>
          </span>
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
        </div>

        <div className="ctrlrow ctrlrow--stack">
          <span>
            {t.opacity} <b className="ctrlrow__val">{dec(opacity, 2, locale)}</b>
          </span>
          <input
            className="range"
            type="range"
            min={0.08}
            max={0.85}
            step={0.01}
            value={opacity}
            onChange={(e) => setOpacity(Number(e.target.value))}
            aria-label={t.opacity}
          />
        </div>

        <div className="ctrlrow">
          <span>{t.box}</span>
          <button
            type="button"
            className="toggle"
            data-on={showBox}
            onClick={() => setShowBox((v) => !v)}
            aria-pressed={showBox}
            style={{ width: "auto" }}
          >
            <i />
          </button>
        </div>

        <div className="ctrlrow">
          <span>{t.labels}</span>
          <button
            type="button"
            className="toggle"
            data-on={showLabels}
            onClick={() => setShowLabels((v) => !v)}
            aria-pressed={showLabels}
            style={{ width: "auto" }}
          >
            <i />
          </button>
        </div>

        <div className="classlist" role="group" aria-label={t.classes}>
          {CLASS_ORDER.map((c) => (
            <button
              key={c}
              type="button"
              className="classbtn"
              data-on={enabled[c]}
              aria-pressed={enabled[c]}
              onClick={() => setEnabled((prev) => ({ ...prev, [c]: !prev[c] }))}
            >
              <i style={{ background: CLASS_META[c].color }} />
              {c} · {CLASS_META[c][locale]}
              <b>{counts[c]}</b>
            </button>
          ))}
        </div>

        <div className="ctrlrow">
          <span>{t.latency}</span>
          <b className="ctrlrow__val" style={{ color: "#f2f0ea" }}>
            {base.meta.ms} ms
          </b>
        </div>

        <div className="stagepanel__foot">
          <Link href={`/${locale}/demo`}>{t.open} →</Link>
        </div>
      </div>
    </div>
  );
}
