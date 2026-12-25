import { NextResponse, type NextRequest } from "next/server";
import { getModelEndpoint } from "@/lib/model";
import { parseDetectionResult } from "@/lib/validate";

export const runtime = "nodejs";
export const maxDuration = 60;
export const dynamic = "force-dynamic";

/**
 * Proksi tipis antara peramban dan layanan inferensi.
 *
 *   peramban -> POST /api/segment (multipart: image, model) -> MODEL_ENDPOINT -> JSON
 *
 * Layanan wajib menjawab dengan bentuk DetectionResult (lihat README):
 *   { width, height, instances: [{ id, cls, conf, areaRatio, bbox, shape, severity }],
 *     meta: { model, variant, ms, source, light } }
 *
 * Semua jalur gagal menjawab JSON `{ error: "<kode>" }`:
 *   400 bad_request | no_image | invalid_model   405 method_not_allowed
 *   413 too_large   415 unsupported_type          429 rate_limited
 *   502 upstream_failed | upstream_unreachable | bad_upstream
 *   503 not_configured                            504 upstream_timeout
 */

const MAX_BYTES = 12 * 1024 * 1024;
const OK_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MODELS = new Set(["baseline", "improved"]);

/* ---------- pembatas laju sederhana per IP (memori proses; cukup untuk EXPO) ---------- */
const RATE_LIMIT = 12;
const RATE_WINDOW_MS = 60_000;
const hits = new Map<string, { count: number; reset: number }>();

function clientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]!.trim();
  return req.headers.get("x-real-ip")?.trim() || "local";
}

function rateLimited(ip: string): { limited: boolean; retryAfter: number } {
  const now = Date.now();
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (v.reset <= now) hits.delete(k);
  }
  const entry = hits.get(ip);
  if (!entry || entry.reset <= now) {
    hits.set(ip, { count: 1, reset: now + RATE_WINDOW_MS });
    return { limited: false, retryAfter: 0 };
  }
  entry.count++;
  if (entry.count > RATE_LIMIT) {
    return { limited: true, retryAfter: Math.ceil((entry.reset - now) / 1000) };
  }
  return { limited: false, retryAfter: 0 };
}

const fail = (error: string, status: number, extra?: Record<string, unknown>, headers?: HeadersInit) =>
  NextResponse.json({ error, ...extra }, { status, headers: { "Cache-Control": "no-store", ...headers } });

export async function GET() {
  return fail("method_not_allowed", 405, undefined, { Allow: "POST" });
}

export async function POST(req: NextRequest) {
  const endpoint = getModelEndpoint();
  if (!endpoint) {
    return fail("not_configured", 503, { message: "MODEL_ENDPOINT or ML_API_URL is not configured." });
  }

  const rl = rateLimited(clientIp(req));
  if (rl.limited) {
    return fail("rate_limited", 429, { retryAfter: rl.retryAfter }, { "Retry-After": String(rl.retryAfter) });
  }

  const declared = Number(req.headers.get("content-length") || 0);
  if (declared > MAX_BYTES + 64 * 1024) {
    return fail("too_large", 413);
  }

  let incoming: FormData;
  try {
    incoming = await req.formData();
  } catch {
    return fail("bad_request", 400);
  }

  const image = incoming.get("image");
  if (!(image instanceof Blob)) {
    return fail("no_image", 400);
  }
  if (!OK_TYPES.has(image.type)) {
    return fail("unsupported_type", 415, { accepted: [...OK_TYPES] });
  }
  if (image.size > MAX_BYTES) {
    return fail("too_large", 413);
  }

  const rawModel = incoming.get("model");
  const model = rawModel === null || rawModel === "" ? "improved" : String(rawModel);
  if (!MODELS.has(model)) {
    return fail("invalid_model", 400, { accepted: [...MODELS] });
  }

  const ext = image.type === "image/png" ? "png" : image.type === "image/webp" ? "webp" : "jpg";
  const forward = new FormData();
  forward.append("image", image, `image.${ext}`);
  forward.append("model", model);

  const upstreamHeaders: Record<string, string> = {};
  const apiKey = process.env.MODEL_API_KEY?.trim();
  if (apiKey) upstreamHeaders["X-API-Key"] = apiKey;

  let upstream: Response;
  try {
    upstream = await fetch(endpoint, {
      method: "POST",
      headers: upstreamHeaders,
      body: forward,
      signal: AbortSignal.timeout(55_000),
      cache: "no-store",
    });
  } catch (err) {
    const timeout = err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError");
    return timeout ? fail("upstream_timeout", 504) : fail("upstream_unreachable", 502);
  }

  if (!upstream.ok) {
    if (upstream.status === 503) {
      return fail("weights_not_found", 503);
    }
    if (upstream.status === 401) {
      return fail("upstream_unauthorized", 502);
    }
    return fail("upstream_failed", 502, { status: upstream.status });
  }

  let data: unknown;
  try {
    data = await upstream.json();
  } catch {
    return fail("bad_upstream", 502);
  }

  const result = parseDetectionResult(data, model as "baseline" | "improved");
  if (!result) {
    return fail("bad_upstream", 502);
  }

  return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
}
