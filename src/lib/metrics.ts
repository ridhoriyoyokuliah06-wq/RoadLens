import raw from "../../public/data/metrics.json";
import type { MetricsFile } from "./types";

export const metrics = raw as MetricsFile;

export function isPending(): boolean {
  return metrics.status !== "final";
}

/** Formats a metric that may not exist yet. Never invents a number. */
export function score(value: number | null, digits = 3): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return value.toFixed(digits);
}

export function int(value: number | null): string {
  if (value === null || value === undefined) return "—";
  return new Intl.NumberFormat("id-ID").format(value);
}
