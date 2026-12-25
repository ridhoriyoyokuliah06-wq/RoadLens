import crypto from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import type { DamageClass, ReportStatus, RoadReport, Severity } from "./types";

/**
 * Penyimpanan laporan lokal berbasis berkas JSON (`data/reports.json`).
 *
 * Di Vercel serverless, direktori proyek bersifat read-only sehingga otomatis
 * memakai `os.tmpdir()/roadlens/reports.json` (bersifat sementara per instance).
 * Untuk produksi permanen multi-instansi, ganti modul ini dengan Supabase/Postgres
 * + object storage untuk foto.
 */

const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "roadlens")
  : path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "reports.json");
const MAX_REPORTS = 200;
const MAX_THUMB_LEN = 320_000; // ~240 KB base64 JPEG data URL

const VALID_STATUS = new Set<ReportStatus>(["new", "verified", "in_progress", "done"]);
const VALID_CLASSES = new Set<DamageClass>(["DEP", "RUT", "UPH", "POT", "PAT"]);
const VALID_SEVERITIES = new Set<Severity>(["low", "mid", "high"]);

const cleanStr = (v: unknown, max: number): string =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

export function isValidStatus(v: unknown): v is ReportStatus {
  return typeof v === "string" && VALID_STATUS.has(v as ReportStatus);
}

function makeTicketId(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const rand = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `RL-${y}${m}${day}-${rand}`;
}

export async function readReports(): Promise<RoadReport[]> {
  try {
    const raw = await fs.readFile(STORE_PATH, "utf8");
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as RoadReport[]) : [];
  } catch (err) {
    if ((err as NodeJS.ErrnoException)?.code === "ENOENT") return [];
    throw err;
  }
}

async function writeReports(items: RoadReport[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${STORE_PATH}.${crypto.randomBytes(4).toString("hex")}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(items, null, 2) + "\n", "utf8");
  await fs.rename(tmp, STORE_PATH);
}

export function validateNewReport(input: unknown): { ok: true; report: RoadReport } | { ok: false; error: string } {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { ok: false, error: "bad_request" };
  }
  const b = input as Record<string, unknown>;

  const locObj = (typeof b.location === "object" && b.location !== null ? b.location : {}) as Record<string, unknown>;
  const address = cleanStr(locObj.address, 240);
  const lat = locObj.lat === null || locObj.lat === undefined || locObj.lat === "" ? null : Number(locObj.lat);
  const lng = locObj.lng === null || locObj.lng === undefined || locObj.lng === "" ? null : Number(locObj.lng);

  if (lat !== null && (!Number.isFinite(lat) || lat < -90 || lat > 90)) {
    return { ok: false, error: "invalid_coordinates" };
  }
  if (lng !== null && (!Number.isFinite(lng) || lng < -180 || lng > 180)) {
    return { ok: false, error: "invalid_coordinates" };
  }
  if (!address && (lat === null || lng === null)) {
    return { ok: false, error: "location_required" };
  }

  const classesRaw = Array.isArray(b.classes) ? b.classes : [];
  const classes = [...new Set(classesRaw.filter((c): c is DamageClass => typeof c === "string" && VALID_CLASSES.has(c as DamageClass)))];

  const rawThumb = cleanStr(b.thumbnail, MAX_THUMB_LEN);
  const safeThumb =
    rawThumb.startsWith("data:image/jpeg;base64,") ||
    rawThumb.startsWith("data:image/webp;base64,") ||
    rawThumb.startsWith("data:image/png;base64,") ||
    rawThumb.startsWith("/img/")
      ? rawThumb
      : "";

  const repObj = (typeof b.reporter === "object" && b.reporter !== null ? b.reporter : {}) as Record<string, unknown>;
  const now = new Date().toISOString();
  const worst =
    b.worstSeverity === null || b.worstSeverity === undefined
      ? null
      : VALID_SEVERITIES.has(b.worstSeverity as Severity)
        ? (b.worstSeverity as Severity)
        : null;

  const report: RoadReport = {
    id: makeTicketId(),
    createdAt: now,
    updatedAt: now,
    status: "new",
    source: b.source === "live" ? "live" : "sample",
    model: cleanStr(b.model, 64) || "yolo26n-seg",
    variant: b.variant === "baseline" ? "baseline" : "improved",
    photoName: cleanStr(b.photoName, 140) || "foto-jalan.jpg",
    thumbnail: safeThumb,
    classes,
    instanceCount: isNum(b.instanceCount) ? Math.max(0, Math.min(500, Math.round(b.instanceCount))) : 0,
    areaRatio: isNum(b.areaRatio) ? Math.max(0, Math.min(1, b.areaRatio)) : 0,
    worstSeverity: worst,
    location: {
      address,
      lat: lat === null ? null : Number(lat.toFixed(6)),
      lng: lng === null ? null : Number(lng.toFixed(6)),
    },
    reporter: {
      name: cleanStr(repObj.name, 80),
      contact: cleanStr(repObj.contact, 120),
    },
    notes: cleanStr(b.notes, 600),
  };

  return { ok: true, report };
}

export async function createReport(report: RoadReport): Promise<RoadReport> {
  const existing = await readReports();
  const next = [report, ...existing].slice(0, MAX_REPORTS);
  await writeReports(next);
  return report;
}

export async function getReportById(id: string): Promise<RoadReport | null> {
  const items = await readReports();
  return items.find((r) => r.id === id) ?? null;
}

export async function updateReportStatus(id: string, status: ReportStatus): Promise<RoadReport | null> {
  const items = await readReports();
  const idx = items.findIndex((r) => r.id === id);
  if (idx < 0) return null;
  const updated: RoadReport = {
    ...items[idx]!,
    status,
    updatedAt: new Date().toISOString(),
  };
  items[idx] = updated;
  await writeReports(items);
  return updated;
}

export async function deleteReport(id: string): Promise<boolean> {
  const items = await readReports();
  const next = items.filter((r) => r.id !== id);
  if (next.length === items.length) return false;
  await writeReports(next);
  return true;
}
