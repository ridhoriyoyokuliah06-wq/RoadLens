/**
 * Endpoint inferensi bersifat opsional dan HANYA dibaca saat runtime di server
 * (Server Component dinamis atau Route Handler — bukan saat build dan bukan di klien).
 *
 * Urutan sumber endpoint:
 *  1. `MODEL_ENDPOINT` (atau `NEXT_PUBLIC_MODEL_ENDPOINT`) — mis. server GPU eksternal
 *     atau `scripts/mock-inference.mjs` lokal.
 *  2. `ML_API_URL` — binding layanan internal Vercel (`app` -> `ml-api` di `vercel.json`).
 *
 * Selama kosong (atau `ml-api` belum memiliki bobot model `.pt`), situs tetap jujur
 * memakai hasil contoh tersimpan berlabel `CONTOH`.
 */

function joinServiceUrl(base: string, pathname: string): string {
  const normalized = base.endsWith("/") ? base : `${base}/`;
  const cleanPath = pathname.replace(/^\/+/, "");
  return new URL(cleanPath, normalized).toString();
}

export function getExplicitModelEndpoint(): string {
  return (
    process.env.MODEL_ENDPOINT?.trim() ||
    process.env.NEXT_PUBLIC_MODEL_ENDPOINT?.trim() ||
    ""
  );
}

export function getModelEndpoint(): string {
  const explicit = getExplicitModelEndpoint();
  if (explicit) return explicit;

  const boundBase = process.env.ML_API_URL?.trim();
  if (!boundBase) return "";

  try {
    return joinServiceUrl(boundBase, "segment");
  } catch {
    return "";
  }
}

function getBoundHealthUrl(): string {
  const boundBase = process.env.ML_API_URL?.trim();
  if (!boundBase) return "";
  try {
    return joinServiceUrl(boundBase, "health");
  } catch {
    return "";
  }
}

/**
 * Mengecek apakah layanan inferensi siap dipakai saat runtime.
 * - Jika `MODEL_ENDPOINT` diisi eksplisit: langsung dianggap `true` (kompatibel dengan server GPU / mock).
 * - Jika memakai binding Vercel `ML_API_URL`: cek `GET /health` singkat dan pastikan minimal satu
 *   bobot model (`baseline_ready` atau `improved_ready`) benar-benar tersedia agar chip tidak
 *   menampilkan `LIVE` palsu sebelum model terlatih dipasang.
 */
export async function isModelLive(): Promise<boolean> {
  if (getExplicitModelEndpoint()) return true;

  const healthUrl = getBoundHealthUrl();
  if (!healthUrl) return false;

  try {
    const res = await fetch(healthUrl, {
      method: "GET",
      signal: AbortSignal.timeout(1200),
      cache: "no-store",
    });
    if (!res.ok) return false;
    const data = (await res.json()) as {
      ok?: unknown;
      baseline_ready?: unknown;
      improved_ready?: unknown;
    };
    return data.ok === true && (data.baseline_ready === true || data.improved_ready === true);
  } catch {
    return false;
  }
}

export const MODEL_NAME = "YOLO26n-seg";
export const MODEL_VERSION = "0.1.0";
