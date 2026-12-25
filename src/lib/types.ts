export type Locale = "id" | "en";

/** Lima kelas deformasi jalan pada dataset PDD2026 (0..4). */
export type DamageClass = "DEP" | "RUT" | "UPH" | "POT" | "PAT";

export type Point = [number, number];

export type Severity = "low" | "mid" | "high";

export type DetectionShape =
  | { kind: "polygon"; points: Point[] }
  | { kind: "stroke"; points: Point[]; width: number };

export type Detection = {
  id: string;
  cls: DamageClass;
  conf: number;
  /** fraction of the image area covered by the mask */
  areaRatio: number;
  /** normalized x, y, w, h */
  bbox: [number, number, number, number];
  shape: DetectionShape;
  severity: Severity;
};

export type LightReading = {
  luminance: number;
  highlight: number;
  shadow: number;
  verdict: "pass" | "warn";
};

export type DetectionResult = {
  image: string;
  width: number;
  height: number;
  instances: Detection[];
  meta: {
    model: string;
    variant: "baseline" | "improved";
    ms: number;
    source: "sample" | "live";
    light: LightReading;
  };
};

export type SampleImage = {
  id: string;
  src: string;
  width: number;
  height: number;
  caption: string;
  credit: string;
  location: string;
};

export type Localized = { id: string; en: string };

export type ExperimentRow = {
  id: string;
  name: Localized;
  detail: Localized;
  map50: number | null;
  map5095: number | null;
  precision: number | null;
  recall: number | null;
  miou: number | null;
  latency: number | null;
  params: number | null;
  highlight?: boolean;
  best?: "map50" | "miou" | "latency" | null;
};

export type MetricsFile = {
  status: "pending" | "final";
  updated: string | null;
  note: Localized;
  headline: {
    map50: number | null;
    miou: number | null;
    latency: number | null;
    images: number | null;
  };
  experiments: ExperimentRow[];
};

export type ReportStatus = "new" | "verified" | "in_progress" | "done";

export type RoadReport = {
  id: string;
  createdAt: string;
  updatedAt: string;
  status: ReportStatus;
  source: "sample" | "live";
  model: string;
  variant: "baseline" | "improved";
  photoName: string;
  /** thumbnail kecil (JPEG data URL atau path sampel) */
  thumbnail: string;
  classes: DamageClass[];
  instanceCount: number;
  areaRatio: number;
  worstSeverity: Severity | null;
  location: {
    address: string;
    lat: number | null;
    lng: number | null;
  };
  reporter: {
    name: string;
    contact: string;
  };
  notes: string;
};
