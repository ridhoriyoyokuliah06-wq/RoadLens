import type { DamageClass, Detection, DetectionResult, Severity } from "./types";
import { CLASS_META } from "./samples";

export const CLASS_ORDER: DamageClass[] = ["DEP", "RUT", "UPH", "POT", "PAT"];

export function classColor(cls: DamageClass): string {
  return CLASS_META[cls].color;
}

export function nf(locale: "id" | "en"): Intl.NumberFormat {
  return new Intl.NumberFormat(locale === "id" ? "id-ID" : "en-US");
}

export function dec(value: number, digits: number, locale: "id" | "en"): string {
  return value.toFixed(digits).replace(".", locale === "id" ? "," : ".");
}

export function pct(value: number, digits = 1, locale: "id" | "en" = "id"): string {
  return `${dec(value * 100, digits, locale)}%`;
}

export function severityOf(areaRatio: number, cls: DamageClass): Severity {
  const weight =
    cls === "POT" ? 1.6 : cls === "UPH" ? 1.3 : cls === "DEP" ? 1.2 : cls === "RUT" ? 1.0 : 0.8;
  const score = areaRatio * 100 * weight;
  if (score >= 9) return "high";
  if (score >= 2.2) return "mid";
  return "low";
}

export function severityLabel(s: Severity, locale: "id" | "en"): string {
  const map = {
    id: { low: "Ringan", mid: "Sedang", high: "Berat" },
    en: { low: "Minor", mid: "Moderate", high: "Severe" },
  };
  return map[locale][s];
}

/** One-word handling advice for the whole photo, mirroring the triage chips on the result card. */
export function verdictLabel(s: Severity, locale: "id" | "en"): string {
  const map = {
    id: { low: "Ringan", mid: "Perlu ditangani", high: "Segera" },
    en: { low: "Minor", mid: "Needs attention", high: "Urgent" },
  };
  return map[locale][s];
}

/**
 * Example outputs are stored once. Switching to the baseline variant lowers
 * confidence and drops borderline instances so the model selector shows a
 * difference before real inference exists. Marked as "sample" everywhere.
 */
export function variantOf(result: DetectionResult, variant: "baseline" | "improved"): DetectionResult {
  if (variant === "improved" || result.meta.variant === "baseline") {
    return { ...result, meta: { ...result.meta, variant } };
  }
  const instances = result.instances
    .map((d) => ({ ...d, conf: Number((d.conf * 0.86).toFixed(3)) }))
    .filter((d) => d.conf >= 0.62);
  return {
    ...result,
    instances,
    meta: { ...result.meta, variant, ms: Math.round(result.meta.ms * 0.94) },
  };
}

export function filterInstances(
  instances: Detection[],
  threshold: number,
  enabled: Record<DamageClass, boolean>,
): Detection[] {
  return instances.filter((d) => d.conf >= threshold && enabled[d.cls]);
}

export function sortByConfidence(instances: Detection[]): Detection[] {
  return [...instances].sort((a, b) => b.conf - a.conf);
}

export function summary(instances: Detection[]) {
  const worst: Severity | null = instances.length
    ? instances.reduce<Severity>((acc, d) => {
        const rank = { low: 0, mid: 1, high: 2 };
        return rank[d.severity] > rank[acc] ? d.severity : acc;
      }, "low")
    : null;
  const classes = new Set(instances.map((d) => d.cls));
  const area = instances.reduce((acc, d) => acc + d.areaRatio, 0);
  return { count: instances.length, classes: classes.size, worst, area };
}
