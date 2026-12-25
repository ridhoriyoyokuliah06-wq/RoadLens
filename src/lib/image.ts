import type { LightReading } from "./types";

const MAX_BYTES = 10 * 1024 * 1024;
const OK_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export function isAcceptableFile(file: File): boolean {
  return OK_TYPES.has(file.type) && file.size <= MAX_BYTES;
}

export function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}

type Decoded = {
  source: CanvasImageSource;
  width: number;
  height: number;
  release: () => void;
};

async function decode(file: Blob): Promise<Decoded> {
  if (typeof createImageBitmap === "function") {
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
      return { source: bmp, width: bmp.width, height: bmp.height, release: () => bmp.close() };
    } catch {
      /* fall through to <img> */
    }
  }
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.decoding = "async";
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error("decode"));
    img.src = url;
  });
  return {
    source: img,
    width: img.naturalWidth,
    height: img.naturalHeight,
    release: () => URL.revokeObjectURL(url),
  };
}

/**
 * Mirrors the clear-weather protocol documented on /riset/dataset.
 * Runs in the browser before anything is uploaded.
 */
export function analyseSource(source: CanvasImageSource, width: number, height: number): LightReading {
  const c = document.createElement("canvas");
  const w = 96;
  const h = Math.max(1, Math.round((96 * height) / width));
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return { luminance: 0, highlight: 0, shadow: 0, verdict: "warn" };
  ctx.drawImage(source, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;
  const n = data.length / 4;
  let sum = 0;
  let hi = 0;
  let sh = 0;
  for (let i = 0; i < data.length; i += 4) {
    const v = Math.max(data[i], data[i + 1], data[i + 2]) / 255;
    sum += v;
    if (v >= 0.95) hi++;
    if (v <= 0.2) sh++;
  }
  const luminance = sum / n;
  const highlight = hi / n;
  const shadow = sh / n;
  return {
    luminance,
    highlight,
    shadow,
    verdict: luminance >= 0.55 && highlight <= 0.08 && shadow <= 0.15 ? "pass" : "warn",
  };
}

export type Prepared = {
  blob: Blob;
  url: string;
  width: number;
  height: number;
  bytesBefore: number;
  bytesAfter: number;
  light: LightReading;
};

export async function prepareFile(file: File, maxSide = 1600, quality = 0.86): Promise<Prepared> {
  const decoded = await decode(file);
  try {
    const scale = Math.min(1, maxSide / Math.max(decoded.width, decoded.height));
    const w = Math.max(1, Math.round(decoded.width * scale));
    const h = Math.max(1, Math.round(decoded.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas");
    ctx.drawImage(decoded.source, 0, 0, w, h);

    const light = analyseSource(canvas, w, h);
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("encode"))),
        "image/jpeg",
        quality,
      );
    });

    return {
      blob,
      url: URL.createObjectURL(blob),
      width: w,
      height: h,
      bytesBefore: file.size,
      bytesAfter: blob.size,
      light,
    };
  } finally {
    decoded.release();
  }
}
