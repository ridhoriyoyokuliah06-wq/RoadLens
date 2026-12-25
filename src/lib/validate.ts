import type { DamageClass, Detection, DetectionResult, LightReading, Point, Severity } from "./types";

/**
 * Validasi bentuk `DetectionResult` dari layanan inferensi.
 * Dipakai oleh proksi `/api/segment` (server) dan oleh ruang kerja (klien) sebagai
 * pengaman kedua, supaya respons yang rusak tidak pernah merusak tampilan panggung.
 */

const CLASSES = new Set<DamageClass>(["DEP", "RUT", "UPH", "POT", "PAT"]);
const SEVERITIES = new Set<Severity>(["low", "mid", "high"]);

const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

function asPoints(v: unknown): Point[] | null {
  if (!Array.isArray(v) || v.length < 2) return null;
  const out: Point[] = [];
  for (const p of v) {
    if (!Array.isArray(p) || p.length < 2 || !isNum(p[0]) || !isNum(p[1])) return null;
    out.push([p[0], p[1]]);
  }
  return out;
}

function asDetection(v: unknown, i: number): Detection | null {
  if (!isObj(v)) return null;
  const cls = v.cls as DamageClass;
  if (!CLASSES.has(cls) || !isNum(v.conf)) return null;
  const bbox = v.bbox;
  if (!Array.isArray(bbox) || bbox.length !== 4 || !bbox.every(isNum)) return null;
  const shape = v.shape;
  if (!isObj(shape)) return null;
  const points = asPoints(shape.points);
  if (!points) return null;
  let parsedShape: Detection["shape"];
  if (shape.kind === "polygon") {
    if (points.length < 3) return null;
    parsedShape = { kind: "polygon", points };
  } else if (shape.kind === "stroke") {
    parsedShape = { kind: "stroke", points, width: isNum(shape.width) ? shape.width : 0.008 };
  } else {
    return null;
  }
  const severity = SEVERITIES.has(v.severity as Severity) ? (v.severity as Severity) : "low";
  return {
    id: typeof v.id === "string" && v.id ? v.id : `d${i + 1}`,
    cls,
    conf: Math.min(1, Math.max(0, v.conf)),
    areaRatio: isNum(v.areaRatio) ? Math.min(1, Math.max(0, v.areaRatio)) : 0,
    bbox: [bbox[0], bbox[1], bbox[2], bbox[3]] as [number, number, number, number],
    shape: parsedShape,
    severity,
  };
}

function asLight(v: unknown): LightReading | undefined {
  if (!isObj(v)) return undefined;
  if (!isNum(v.luminance) || !isNum(v.highlight) || !isNum(v.shadow)) return undefined;
  return {
    luminance: v.luminance,
    highlight: v.highlight,
    shadow: v.shadow,
    verdict: v.verdict === "pass" ? "pass" : "warn",
  };
}

/**
 * Mengembalikan hasil yang sudah dinormalisasi, atau `null` bila bentuknya tidak sesuai kontrak
 * (wajib: `instances` berupa array instance yang valid, `meta` berupa objek, `width`/`height` positif).
 * `meta.source` selalu dipaksa menjadi `"live"` karena data ini memang datang dari endpoint model.
 */
export function parseDetectionResult(
  data: unknown,
  fallbackVariant: "baseline" | "improved" = "improved",
): DetectionResult | null {
  if (!isObj(data) || !Array.isArray(data.instances) || !isObj(data.meta)) return null;
  if (!isNum(data.width) || !isNum(data.height) || data.width <= 0 || data.height <= 0) return null;
  const instances: Detection[] = [];
  for (let i = 0; i < data.instances.length; i++) {
    const d = asDetection(data.instances[i], i);
    if (!d) return null;
    instances.push(d);
  }
  const meta = data.meta;
  const variant = meta.variant === "baseline" || meta.variant === "improved" ? meta.variant : fallbackVariant;
  return {
    image: typeof data.image === "string" ? data.image : "upload.jpg",
    width: data.width,
    height: data.height,
    instances,
    meta: {
      model: typeof meta.model === "string" && meta.model ? meta.model : "unknown",
      variant,
      ms: isNum(meta.ms) ? Math.max(0, Math.round(meta.ms)) : 0,
      source: "live",
      light: asLight(meta.light) as LightReading,
    },
  };
}
