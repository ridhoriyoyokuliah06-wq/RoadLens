"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dict";
import { CLASS_META, SAMPLES, SAMPLE_RESULTS } from "@/lib/samples";
import type { DamageClass, DetectionResult, LightReading, Severity } from "@/lib/types";
import { CLASS_ORDER, dec, filterInstances, pct, severityLabel, summary, variantOf, verdictLabel } from "@/lib/ui";
import { formatBytes, isAcceptableFile, prepareFile } from "@/lib/image";
import { extractExifGps } from "@/lib/exif";
import { parseDetectionResult } from "@/lib/validate";
import { MaskLayer } from "@/components/mask-layer";
import { ReportForm } from "@/components/report-form";

type Variant = "baseline" | "improved";
type Phase = "idle" | "working" | "done" | "error";
type Source = { kind: "sample"; id: string } | { kind: "file" };

type Preview = {
  url: string;
  width: number;
  height: number;
  bytesBefore: number;
  bytesAfter: number;
  owned: boolean;
};

type Extra = Dict["workspace"];

/** One saved analysis, kept in localStorage so the report list survives a reload. */
type HistEntry = {
  id: string;
  name: string;
  at: number;
  variant: Variant;
  area: number;
  worst: Severity | null;
  count: number;
  src: string;
};

const HISTORY_KEY = "roadlens:history";
const SEVERITIES = new Set<Severity>(["low", "mid", "high"]);

/** Buang entri riwayat yang rusak / tidak lengkap dari localStorage. */
function parseHistory(raw: string): HistEntry[] {
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) return [];
  const out: HistEntry[] = [];
  for (const item of parsed) {
    if (typeof item !== "object" || item === null) continue;
    const e = item as Record<string, unknown>;
    if (
      typeof e.id !== "string" || !e.id ||
      typeof e.name !== "string" ||
      typeof e.at !== "number" || !Number.isFinite(e.at) ||
      typeof e.src !== "string" || !e.src ||
      typeof e.count !== "number" || !Number.isFinite(e.count) || e.count < 0 ||
      typeof e.area !== "number" || !Number.isFinite(e.area) || e.area < 0
    ) {
      continue;
    }
    const variant: Variant = e.variant === "baseline" ? "baseline" : "improved";
    const worst: Severity | null =
      e.worst === null ? null : SEVERITIES.has(e.worst as Severity) ? (e.worst as Severity) : null;
    out.push({ id: e.id, name: e.name, at: e.at, variant, area: e.area, worst, count: e.count, src: e.src });
    if (out.length >= 6) break;
  }
  return out;
}

/** Uploaded photos live in memory as blob URLs; shrink them to a small JPEG data URL before storing. */
function thumbDataUrl(url: string, w: number, h: number): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const tw = 192;
        const th = Math.max(1, Math.round((tw * h) / Math.max(1, w)));
        const c = document.createElement("canvas");
        c.width = tw;
        c.height = th;
        const ctx = c.getContext("2d");
        if (!ctx) return resolve(url);
        ctx.drawImage(img, 0, 0, tw, th);
        resolve(c.toDataURL("image/jpeg", 0.72));
      } catch {
        resolve(url);
      }
    };
    img.onerror = () => resolve(url);
    img.src = url;
  });
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** The workspace opens on the first stored example, so the first screen shows a real result. */
const FIRST_SAMPLE = SAMPLES[0];
const FIRST_RESULT = SAMPLE_RESULTS[FIRST_SAMPLE.id];

const rv = (ms: number) => ({ ["--delay" as string]: `${ms}ms` });

export function Workspace({
  locale,
  t,
  extra,
  reportDict,
  live,
}: {
  locale: Locale;
  t: Dict["demo"];
  extra: Extra;
  reportDict: Dict["report"];
  live: boolean;
}) {
  const [source, setSource] = useState<Source | null>({ kind: "sample", id: FIRST_SAMPLE.id });
  const [preview, setPreview] = useState<Preview | null>({
    url: FIRST_SAMPLE.src,
    width: FIRST_SAMPLE.width,
    height: FIRST_SAMPLE.height,
    bytesBefore: 0,
    bytesAfter: 0,
    owned: false,
  });
  const [base, setBase] = useState<DetectionResult | null>(FIRST_RESULT);
  const [light, setLight] = useState<LightReading | null>(FIRST_RESULT.meta.light);
  const [phase, setPhase] = useState<Phase>("done");
  const [stage, setStage] = useState(0);
  const [notice, setNotice] = useState<"no-model" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const [model, setModel] = useState<Variant>("improved");
  const [threshold, setThreshold] = useState(0.5);
  const [opacity, setOpacity] = useState(0.36);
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
  const [fileName, setFileName] = useState<string | null>(null);
  const [exifGps, setExifGps] = useState<{ lat: number; lng: number } | null>(null);
  const [history, setHistory] = useState<HistEntry[]>([]);
  const [saved, setSaved] = useState(false);

  const runId = useRef(0);
  const blobRef = useRef<Blob | null>(null);
  const previewRef = useRef<Preview | null>(null);
  const savedTimer = useRef<number | null>(null);

  const stages = [
    t.stagePre,
    t.stageLight,
    t.stageInfer,
    t.stagePost,
    t.stageRender,
  ];

  const releasePreview = useCallback((p: Preview | null) => {
    if (p?.owned) URL.revokeObjectURL(p.url);
  }, []);

  useEffect(() => {
    previewRef.current = preview;
  }, [preview]);

  useEffect(() => {
    return () => {
      const p = previewRef.current;
      if (p?.owned) URL.revokeObjectURL(p.url);
    };
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (!raw) return;
      const valid = parseHistory(raw);
      if (valid.length) setHistory(valid);
    } catch {
      /* storage unavailable or malformed */
    }
    return () => {
      if (savedTimer.current) window.clearTimeout(savedTimer.current);
    };
  }, []);

  const displayed = useMemo(() => {
    if (!base) return null;
    return source?.kind === "sample" ? variantOf(base, model) : base;
  }, [base, model, source]);

  const shown = useMemo(() => {
    if (!displayed) return [];
    return filterInstances(displayed.instances, threshold, enabled);
  }, [displayed, threshold, enabled]);

  const sum = summary(shown);
  const activeLight = light ?? displayed?.meta.light ?? null;

  /* Baseline and modified outputs for the same stored example, counted per class. */
  const cmp = useMemo(() => {
    if (!base || source?.kind !== "sample") return null;
    const lo = filterInstances(variantOf(base, "baseline").instances, threshold, enabled);
    const hi = filterInstances(variantOf(base, "improved").instances, threshold, enabled);
    const loIds = new Set(lo.map((d) => d.id));
    const rows = CLASS_ORDER.map((c) => ({
      c,
      base: lo.filter((d) => d.cls === c).length,
      improved: hi.filter((d) => d.cls === c).length,
    })).filter((r) => r.base || r.improved);
    const missed = hi.filter((d) => !loIds.has(d.id)).length;
    return { rows, missed };
  }, [base, enabled, source, threshold]);

  const execute = useCallback(
    async (src: Source, variant: Variant) => {
      const id = ++runId.current;
      setPhase("working");
      setStage(0);
      setBase(null);
      setNotice(null);
      setError(null);
      for (let i = 0; i < 5; i++) {
        if (id !== runId.current) return;
        setStage(i);
        await sleep(i === 0 ? 240 : 440);
      }
      if (id !== runId.current) return;

      if (src.kind === "sample") {
        const r = SAMPLE_RESULTS[src.id];
        setBase(r);
        setLight(r.meta.light);
        setPhase("done");
        return;
      }

      if (!live || !blobRef.current) {
        setNotice("no-model");
        setPhase("done");
        return;
      }

      try {
        const fd = new FormData();
        fd.append("image", blobRef.current, "upload.jpg");
        fd.append("model", variant);
        const res = await fetch("/api/segment", { method: "POST", body: fd });
        if (res.status === 429) {
          setError(extra.rateLimited);
          setPhase("error");
          return;
        }
        if (!res.ok) throw new Error(String(res.status));
        const raw: unknown = await res.json();
        const data = parseDetectionResult(raw, variant);
        if (!data) throw new Error("bad_payload");
        setBase(data);
        if (data.meta.light) setLight(data.meta.light);
        setPhase("done");
      } catch {
        setError(extra.networkError);
        setPhase("error");
      }
    },
    [extra.networkError, extra.rateLimited, live],
  );

  const pickSample = useCallback(
    (sid: string) => {
      const s = SAMPLES.find((x) => x.id === sid);
      if (!s) return;
      releasePreview(preview);
      blobRef.current = null;
      setSource({ kind: "sample", id: sid });
      setFileName(null);
      setExifGps(null);
      setPreview({ url: s.src, width: s.width, height: s.height, bytesBefore: 0, bytesAfter: 0, owned: false });
      setLight(null);
      void execute({ kind: "sample", id: sid }, model);
    },
    [execute, model, preview, releasePreview],
  );

  const pickFile = useCallback(
    async (file: File | null | undefined) => {
      if (!file) return;
      if (!isAcceptableFile(file)) {
        setError(t.errorFile);
        return;
      }
      setError(null);
      try {
        const [prepared, gps] = await Promise.all([prepareFile(file), extractExifGps(file)]);
        releasePreview(preview);
        blobRef.current = prepared.blob;
        setSource({ kind: "file" });
        setFileName(file.name);
        setExifGps(gps);
        setPreview({
          url: prepared.url,
          width: prepared.width,
          height: prepared.height,
          bytesBefore: prepared.bytesBefore,
          bytesAfter: prepared.bytesAfter,
          owned: true,
        });
        setLight(prepared.light);
        void execute({ kind: "file" }, model);
      } catch {
        setError(t.errorFile);
      }
    },
    [execute, model, preview, releasePreview, t.errorFile],
  );

  const clear = useCallback(() => {
    runId.current++;
    releasePreview(preview);
    blobRef.current = null;
    setSource(null);
    setFileName(null);
    setExifGps(null);
    setPreview(null);
    setBase(null);
    setLight(null);
    setPhase("idle");
    setNotice(null);
    setError(null);
  }, [preview, releasePreview]);

  const rerun = useCallback(() => {
    if (!source) return;
    void execute(source, model);
  }, [execute, model, source]);

  /* ---------- exports ---------- */
  const download = (blob: Blob, name: string) => {
    const a = document.createElement("a");
    const url = URL.createObjectURL(blob);
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  const exportPng = () => {
    if (!preview || !displayed) return;
    const w = displayed.width;
    const h = displayed.height;
    const snap = shown;
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, w, h);
      for (const d of snap) {
        const color = CLASS_META[d.cls].color;
        ctx.save();
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        if (d.shape.kind === "polygon") {
          ctx.beginPath();
          d.shape.points.forEach(([x, y], i) =>
            i ? ctx.lineTo(x * w, y * h) : ctx.moveTo(x * w, y * h),
          );
          ctx.closePath();
          ctx.globalAlpha = opacity;
          ctx.fillStyle = color;
          ctx.fill();
          ctx.globalAlpha = 0.95;
          ctx.lineWidth = Math.max(2, w * 0.0022);
          ctx.strokeStyle = color;
          ctx.stroke();
        } else {
          ctx.beginPath();
          d.shape.points.forEach(([x, y], i) =>
            i ? ctx.lineTo(x * w, y * h) : ctx.moveTo(x * w, y * h),
          );
          ctx.globalAlpha = Math.min(0.42, opacity);
          ctx.lineWidth = Math.max(4, d.shape.width * w) * 2.1;
          ctx.strokeStyle = color;
          ctx.stroke();
          ctx.globalAlpha = Math.min(1, opacity + 0.35);
          ctx.lineWidth = Math.max(4, d.shape.width * w);
          ctx.stroke();
        }
        ctx.restore();
      }
      c.toBlob((b) => b && download(b, `roadlens-${Date.now()}.png`), "image/png");
    };
    img.src = preview.url;
  };

  const exportJson = () => {
    if (!displayed) return;
    const payload = {
      image: { width: displayed.width, height: displayed.height, source: source?.kind ?? "none" },
      model: { name: displayed.meta.model, variant: displayed.meta.variant },
      latencyMs: displayed.meta.ms,
      light: displayed.meta.light,
      settings: { threshold, classes: enabled },
      instances: shown.map((d) => ({
        id: d.id,
        class: d.cls,
        name: CLASS_META[d.cls][locale],
        confidence: d.conf,
        areaRatio: Number(d.areaRatio.toFixed(4)),
        bbox: d.bbox.map((v) => Number(v.toFixed(4))),
        severity: d.severity,
      })),
    };
    download(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }), `roadlens-${Date.now()}.json`);
  };

  /** Thumbnail JPEG kecil beserta overlay mask untuk disimpan pada tiket laporan. */
  const buildReportThumbnail = useCallback((): Promise<string> => {
    if (!preview || !displayed) return Promise.resolve("");
    const w = 480;
    const h = Math.max(1, Math.round((w * displayed.height) / Math.max(1, displayed.width)));
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        try {
          const c = document.createElement("canvas");
          c.width = w;
          c.height = h;
          const ctx = c.getContext("2d");
          if (!ctx) return resolve("");
          ctx.drawImage(img, 0, 0, w, h);
          for (const d of shown) {
            const color = CLASS_META[d.cls].color;
            ctx.save();
            ctx.lineJoin = "round";
            ctx.lineCap = "round";
            if (d.shape.kind === "polygon") {
              ctx.beginPath();
              d.shape.points.forEach(([x, y], i) => (i ? ctx.lineTo(x * w, y * h) : ctx.moveTo(x * w, y * h)));
              ctx.closePath();
              ctx.globalAlpha = opacity;
              ctx.fillStyle = color;
              ctx.fill();
              ctx.globalAlpha = 0.95;
              ctx.lineWidth = 2;
              ctx.strokeStyle = color;
              ctx.stroke();
            } else {
              ctx.beginPath();
              d.shape.points.forEach(([x, y], i) => (i ? ctx.lineTo(x * w, y * h) : ctx.moveTo(x * w, y * h)));
              ctx.globalAlpha = Math.min(1, opacity + 0.35);
              ctx.lineWidth = Math.max(2, d.shape.width * w);
              ctx.strokeStyle = color;
              ctx.stroke();
            }
            ctx.restore();
          }
          resolve(c.toDataURL("image/jpeg", 0.72));
        } catch {
          resolve("");
        }
      };
      img.onerror = () => resolve("");
      img.src = preview.url;
    });
  }, [displayed, opacity, preview, shown]);

  /* ---------- saved reports (this browser only) ---------- */
  const saveHistory = async () => {
    if (!displayed || !preview) return;
    const thumb =
      source?.kind === "sample" ? preview.url : await thumbDataUrl(preview.url, preview.width, preview.height);
    const name =
      source?.kind === "sample"
        ? SAMPLES.find((s) => s.id === source.id)?.caption ?? "contoh"
        : fileName ?? "foto";
    const entry: HistEntry = {
      id: Date.now().toString(36),
      name,
      at: Date.now(),
      variant: displayed.meta.variant,
      area: sum.area,
      worst: sum.worst,
      count: sum.count,
      src: thumb,
    };
    setHistory((prev) => {
      const next = [entry, ...prev].slice(0, 6);
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      } catch {
        /* storage full: the list still holds in memory */
      }
      return next;
    });
    setSaved(true);
    if (savedTimer.current) window.clearTimeout(savedTimer.current);
    savedTimer.current = window.setTimeout(() => setSaved(false), 1800);
  };

  const clearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch {
      /* ignore */
    }
  };

  /* pick up a photo chosen in the closing section of the landing page */
  const pendingDone = useRef(false);
  useEffect(() => {
    if (pendingDone.current) return;
    pendingDone.current = true;
    let stored: string | null = null;
    try {
      stored = sessionStorage.getItem("roadlens:pending");
      if (stored) sessionStorage.removeItem("roadlens:pending");
    } catch {
      /* storage unavailable */
    }
    if (!stored) return;
    void (async () => {
      try {
        const res = await fetch(stored);
        const blob = await res.blob();
        const file = new File([blob], "foto-anda.jpg", { type: blob.type || "image/jpeg" });
        await pickFile(file);
      } catch {
        /* ignore, the user can pick it again */
      }
    })();
  }, [pickFile]);

  const hasResult = phase === "done" && displayed && shown.length > 0;
  const fmtDate = (ms: number) =>
    new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(ms);

  const stageClasses = CLASS_ORDER.filter((c) => shown.some((d) => d.cls === c)).join(", ");
  const stageAria =
    displayed && shown.length > 0
      ? extra.stageAria.replace("{count}", String(shown.length)).replace("{classes}", stageClasses)
      : displayed
        ? extra.stageAriaNone
        : undefined;

  return (
    <>
    <div className="printhead" aria-hidden="true">
      <strong>{extra.printTitle}</strong>
      <span>
        {extra.printDate}: {fmtDate(Date.now())}
        {displayed
          ? ` · ${extra.printSource}: ${displayed.meta.source === "live" ? extra.printSourceLive : extra.printSourceSample}`
          : ""}
      </span>
    </div>
    <div className="ws">
      {/* ---------------- side: input + controls ---------------- */}
      <aside className="ws__side">
        <section className="panel panel--paper" data-ui data-reveal>
          <h3>
            {t.panelPhoto}
            <span>{preview && preview.bytesBefore > 0 ? `${preview.width}×${preview.height}` : t.panelPhotoMeta}</span>
          </h3>
          <label
            className="drop"
            data-over={dragOver}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              void pickFile(e.dataTransfer.files?.[0]);
            }}
          >
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                void pickFile(e.target.files?.[0]);
                e.currentTarget.value = "";
              }}
              aria-label={t.uploadTitle}
            />
            <strong>{dragOver ? t.dropActive : t.uploadTitle}</strong>
            <span>{t.uploadHint}</span>
          </label>
          {preview && preview.bytesBefore > 0 && (
            <p className="bytesline">
              <b>{extra.compressed}</b> {formatBytes(preview.bytesBefore)} → {formatBytes(preview.bytesAfter)}
            </p>
          )}
          <label className="btn btn--sm btn--outline cam-btn">
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(e) => {
                void pickFile(e.target.files?.[0]);
                e.currentTarget.value = "";
              }}
              aria-label={reportDict.cameraBtn}
            />
            {reportDict.cameraBtn}
          </label>
        </section>

        <section className="panel panel--paper" data-reveal style={rv(70)}>
          <h3>
            {t.samples}
            <span>{t.samplesNote}</span>
          </h3>
          <div className="samples">
            {SAMPLES.map((s) => (
              <button
                key={s.id}
                type="button"
                data-on={source?.kind === "sample" && source.id === s.id}
                data-tilt="7"
                data-tilt-tone="dark"
                onClick={() => pickSample(s.id)}
                title={s.caption}
              >
                <img src={s.src} alt={s.caption} loading="lazy" />
              </button>
            ))}
          </div>
        </section>

        <section className="panel" data-ui data-reveal style={rv(130)}>
          <h3>
            {t.resultTitle}
            <span>
              <span className={`chip ${live ? "chip--live" : "chip--demo"}`}>
                {live ? "LIVE" : "CONTOH"}
              </span>
            </span>
          </h3>

          <div className="field">
            <div className="field__top">
              <span>{t.model}</span>
              <div className="seg" role="group" aria-label={t.model}>
                <button type="button" data-on={model === "baseline"} onClick={() => setModel("baseline")}>
                  {t.modelBase}
                </button>
                <button type="button" data-on={model === "improved"} onClick={() => setModel("improved")}>
                  {t.modelImproved}
                </button>
              </div>
            </div>
          </div>

          <div className="field">
            <div className="field__top">
              <span>{t.threshold}</span>
              <b>{dec(threshold, 2, locale)}</b>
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
          </div>

          <div className="field">
            <div className="field__top">
              <span>{t.opacity}</span>
              <b>{dec(opacity, 2, locale)}</b>
            </div>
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

          <div className="field">
            <button type="button" className="toggle" data-on={showBox} onClick={() => setShowBox((v) => !v)} aria-pressed={showBox}>
              {t.showBox}
              <i />
            </button>
            <button type="button" className="toggle" data-on={showLabels} onClick={() => setShowLabels((v) => !v)} aria-pressed={showLabels}>
              {t.showLabels}
              <i />
            </button>
          </div>

          <div className="field">
            <div className="field__top">
              <span>{t.classes}</span>
            </div>
            <div className="filters" role="group" aria-label={t.classes}>
              {CLASS_ORDER.map((c) => (
                <button
                  key={c}
                  type="button"
                  className="filter"
                  data-on={enabled[c]}
                  aria-pressed={enabled[c]}
                  onClick={() => setEnabled((prev) => ({ ...prev, [c]: !prev[c] }))}
                >
                  <i style={{ background: CLASS_META[c].color }} />
                  {c} · {CLASS_META[c][locale]}
                  <b>{displayed ? displayed.instances.filter((d) => d.cls === c && d.conf >= threshold).length : 0}</b>
                </button>
              ))}
            </div>
          </div>

          <div className="resact">
            <button type="button" className="btn btn--sm" onClick={rerun} disabled={!source || phase === "working"}>
              {base ? t.rerun : t.run}
            </button>
            {source && (
              <button type="button" className="btn btn--sm btn--outline" onClick={clear}>
                {t.clear}
              </button>
            )}
          </div>
        </section>

        {activeLight && (
          <section className="panel panel--paper" data-ui data-reveal style={rv(180)} aria-live="polite">
            <h3>{t.lightTitle}</h3>
            <div className="light">
              <div className="light__row">
                <span>{t.lightLum}</span>
                <b>{dec(activeLight.luminance, 2, locale)}</b>
              </div>
              <div className="light__row">
                <span>{t.lightHigh}</span>
                <b>{pct(activeLight.highlight, 1, locale)}</b>
              </div>
              <div className="light__row">
                <span>{t.lightShadow}</span>
                <b>{pct(activeLight.shadow, 1, locale)}</b>
              </div>
              <div className={`light__verdict ${activeLight.verdict === "warn" ? "light__verdict--warn" : ""}`}>
                <i />
                {activeLight.verdict === "pass" ? t.lightPass : t.lightWarn}
              </div>
            </div>
          </section>
        )}
      </aside>

      {/* ---------------- main: stage + table ---------------- */}
      <div className="ws__main">
        <div className="stage" data-ui data-reveal style={rv(40)}>
          <div className="stage__bar">
            <span>{preview ? `${preview.width} × ${preview.height}` : "—"}</span>
            <span>
              {displayed ? (
                <>
                  <b>{displayed.meta.model}</b> · {displayed.meta.variant === "improved" ? t.modelImproved : t.modelBase} · {displayed.meta.ms} ms
                </>
              ) : (
                t.readyHint
              )}
            </span>
            <span>
              {displayed && (
                <span className={`chip ${displayed.meta.source === "live" ? "chip--live" : "chip--demo"}`}>
                  {displayed.meta.source === "live" ? "LIVE" : "CONTOH"}
                </span>
              )}
            </span>
          </div>

          <div className="stage__view" aria-live="polite">
            {phase === "working" && <div className="stage__scan" aria-hidden="true" />}

            {phase === "working" && (
              <div className="progress" role="status" aria-label={t.running}>
                {stages.map((s, i) => (
                  <div key={s} className="progress__row" data-state={i < stage ? "done" : i === stage ? "active" : "todo"}>
                    <span className="progress__dot" />
                    {s}
                  </div>
                ))}
                <div className="progress__bar">
                  <i style={{ width: `${((stage + 1) / stages.length) * 100}%` }} />
                </div>
              </div>
            )}

            {phase !== "working" && preview && displayed && shown.length > 0 && (
              <div className="canvasbox" role="img" aria-label={stageAria}>
                <img src={preview.url} width={displayed.width} height={displayed.height} alt={extra.photoLabel} />
                <MaskLayer
                  width={displayed.width}
                  height={displayed.height}
                  instances={shown}
                  opacity={opacity}
                  showBox={showBox}
                  showLabels={showLabels}
                  locale={locale}
                  activeId={hover}
                  onHover={setHover}
                />
              </div>
            )}

            {phase !== "working" && preview && displayed && shown.length === 0 && (
              <>
                <div className="canvasbox canvasbox--dim">
                  <img src={preview.url} width={displayed.width} height={displayed.height} alt={extra.photoLabel} />
                </div>
                <div className="stage__empty">
                  <strong>{t.resultTitle}</strong>
                  <span>{t.none}</span>
                </div>
              </>
            )}

            {phase !== "working" && preview && !displayed && phase === "done" && notice === "no-model" && (
              <>
                <div className="canvasbox canvasbox--dim">
                  <img src={preview.url} width={preview.width} height={preview.height} alt={extra.photoLabel} />
                </div>
                <div className="stage__empty stage__empty--over">
                  <strong>{extra.noModelTitle}</strong>
                  <span>{extra.noModelBody}</span>
                </div>
              </>
            )}

            {phase === "error" && (
              <div className="stage__empty">
                <strong>{t.resultTitle}</strong>
                <span>{error}</span>
              </div>
            )}

            {!preview && phase !== "working" && (
              <div className="stage__empty">
                <strong>{t.emptyTitle}</strong>
                <span>{t.emptyBody}</span>
                {error && <span style={{ color: "#f0a5a5" }}>{error}</span>}
              </div>
            )}
          </div>

          {hasResult && displayed && (
            <div className="stage__legend" data-reveal style={rv(120)}>
              {CLASS_ORDER.filter((c) => shown.some((d) => d.cls === c)).map((c) => (
                <span key={c}>
                  <i style={{ background: CLASS_META[c].color }} />
                  {c} {CLASS_META[c][locale]}
                </span>
              ))}
            </div>
          )}
        </div>

        {hasResult && displayed && (
          <>
            <div className="summary" aria-live="polite" data-ui>
              <div data-reveal data-tilt="5" data-spot style={rv(0)}>
                <b>{pct(sum.area, 1, locale)}</b>
                <span>{extra.summaryArea}</span>
              </div>
              <div data-reveal data-tilt="5" data-spot style={rv(70)}>
                <b>{sum.count}</b>
                <span>{t.summaryInstances}</span>
              </div>
              <div data-reveal data-tilt="5" data-spot style={rv(140)}>
                <b>{sum.worst ? verdictLabel(sum.worst, locale) : "—"}</b>
                <span>{extra.summaryStatus}</span>
              </div>
              <div data-reveal data-tilt="5" data-spot style={rv(210)}>
                <b>{displayed.meta.ms} ms</b>
                <span>{t.summaryTime}</span>
              </div>
            </div>

            <section className="panel panel--paper" data-ui data-reveal style={{ marginTop: 8 }}>
              <h3>
                {t.resultTitle}
                <span>
                  {shown.length} {t.summaryInstances.toLowerCase()}
                </span>
              </h3>
              <table className="itable">
                <thead>
                  <tr>
                    <th>{t.tableClass}</th>
                    <th>{t.tableConf}</th>
                    <th>{t.tableArea}</th>
                    <th>{t.tableBox}</th>
                    <th>{t.tableSeverity}</th>
                  </tr>
                </thead>
                <tbody>
                  {[...shown]
                    .sort((a, b) => b.conf - a.conf)
                    .map((d) => (
                      <tr
                        key={d.id}
                        tabIndex={0}
                        data-on={hover === d.id}
                        onMouseEnter={() => setHover(d.id)}
                        onMouseLeave={() => setHover(null)}
                        onFocus={() => setHover(d.id)}
                        onBlur={() => setHover(null)}
                      >
                        <td>
                          <span className="swatch">
                            <i style={{ background: CLASS_META[d.cls].color }} />
                            <b>{d.cls}</b> {CLASS_META[d.cls][locale]}
                          </span>
                        </td>
                        <td>{dec(d.conf, 2, locale)}</td>
                        <td>{pct(d.areaRatio, 2, locale)}</td>
                        <td>
                          {Math.round(d.bbox[0] * 100)}, {Math.round(d.bbox[1] * 100)}, {Math.round(d.bbox[2] * 100)}, {Math.round(d.bbox[3] * 100)}
                        </td>
                        <td>
                          <span className={`sev sev--${d.severity}`}>
                            <i />
                            {severityLabel(d.severity, locale)}
                          </span>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>

              <div className="resact">
                <button type="button" className="btn btn--sm" onClick={() => void saveHistory()}>
                  {saved ? extra.historySaved : extra.historySave}
                </button>
                <button type="button" className="btn btn--sm btn--outline" onClick={exportPng}>
                  {t.exportPng}
                </button>
                <button type="button" className="btn btn--sm btn--outline" onClick={exportJson}>
                  {t.exportJson}
                </button>
                <button type="button" className="btn btn--sm btn--outline" onClick={() => window.print()}>
                  {t.print}
                </button>
              </div>

              {cmp && cmp.rows.length > 0 && (
                <div className="cmp" data-reveal style={rv(90)}>
                  <h4>
                    {extra.compareTitle}
                    <span className={`chip ${displayed.meta.source === "live" ? "chip--live" : "chip--demo"}`}>
                      {displayed.meta.source === "live" ? "LIVE" : "CONTOH"}
                    </span>
                  </h4>
                  <p className="cmp__lead">{extra.compareLead}</p>
                  <table className="itable">
                    <thead>
                      <tr>
                        <th>{t.tableClass}</th>
                        <th>{extra.compareBase}</th>
                        <th>{extra.compareImproved}</th>
                        <th>{extra.compareDelta}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cmp.rows.map((row) => {
                        const diff = row.improved - row.base;
                        return (
                          <tr key={row.c}>
                            <td>
                              <span className="swatch">
                                <i style={{ background: CLASS_META[row.c].color }} />
                                <b>{row.c}</b> {CLASS_META[row.c][locale]}
                              </span>
                            </td>
                            <td>{row.base}</td>
                            <td>
                              <b>{row.improved}</b>
                            </td>
                            <td className={diff > 0 ? "cmp__up" : undefined}>
                              {diff > 0 ? `+${diff}` : diff}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  <p className="cmp__note">
                    <b>{cmp.missed}</b> {extra.compareMissed}
                  </p>
                </div>
              )}
            </section>

            <div className="wsnote" data-reveal style={rv(60)}>
              <b>{t.readTitle}.</b> {t.readBody}
            </div>
            <div className="wsnote" data-reveal style={{ ...rv(120), marginTop: 8 }}>
              <b>{displayed.meta.source === "live" ? t.noteLive : t.noteSample}</b>
            </div>

            <ReportForm
              locale={locale}
              t={reportDict}
              source={displayed.meta.source}
              model={displayed.meta.model}
              variant={displayed.meta.variant}
              photoName={
                source?.kind === "sample"
                  ? SAMPLES.find((s) => s.id === source.id)?.id ?? "sample"
                  : fileName ?? "upload.jpg"
              }
              classes={CLASS_ORDER.filter((c) => shown.some((d) => d.cls === c))}
              instanceCount={sum.count}
              areaRatio={sum.area}
              worstSeverity={sum.worst}
              initialGps={exifGps}
              getThumbnail={buildReportThumbnail}
            />
          </>
        )}
      </div>
    </div>

    <section className="history" data-ui data-reveal>
      <div className="history__head">
        <h2>{extra.historyTitle}</h2>
        <p>{extra.historyLead}</p>
        {history.length > 0 && (
          <button type="button" className="btn btn--sm btn--outline" onClick={clearHistory}>
            {extra.historyClear}
          </button>
        )}
      </div>
      {history.length === 0 ? (
        <p className="history__empty">{extra.historyEmpty}</p>
      ) : (
        <ol className="history__list">
          {history.map((it) => (
            <li key={it.id} className="history__row">
              <img src={it.src} alt="" width={72} height={54} />
              <span className="history__name">{it.name}</span>
              <span className="history__meta">
                {fmtDate(it.at)} · {it.variant === "improved" ? t.modelImproved : t.modelBase} · {it.count}{" "}
                {t.summaryInstances.toLowerCase()}
              </span>
              <b className="history__area">{pct(it.area, 1, locale)}</b>
              <span className={`sev sev--${it.worst ?? "low"}`}>
                <i />
                {it.worst ? verdictLabel(it.worst, locale) : "—"}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
    </>
  );
}
