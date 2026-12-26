"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dict";
import { formatReportDraft, mapLinks, reportStatusLabel } from "@/lib/report-draft";
import { CLASS_META } from "@/lib/samples";
import type { ReportStatus, RoadReport } from "@/lib/types";
import { pct, verdictLabel } from "@/lib/ui";

const STATUSES: ReportStatus[] = ["new", "verified", "in_progress", "done"];
const rv = (ms: number) => ({ ["--delay" as string]: `${ms}ms` });

export function ReportsBoard({
  locale,
  t,
  initial,
}: {
  locale: Locale;
  t: Dict["report"];
  initial: RoadReport[];
}) {
  const [reports, setReports] = useState<RoadReport[]>(initial);
  const [filter, setFilter] = useState<ReportStatus | "all">("all");
  const [err, setErr] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const counts = useMemo(() => {
    const c = { total: reports.length, new: 0, verified: 0, in_progress: 0, done: 0 };
    for (const r of reports) c[r.status]++;
    return c;
  }, [reports]);

  const visible = useMemo(
    () => (filter === "all" ? reports : reports.filter((r) => r.status === filter)),
    [filter, reports],
  );

  const fmtDate = (iso: string) =>
    new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));

  const changeStatus = async (id: string, status: ReportStatus) => {
    setErr(null);
    setBusyId(id);
    try {
      const res = await fetch(`/api/reports/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as { report: RoadReport };
      setReports((prev) => prev.map((r) => (r.id === id ? data.report : r)));
    } catch {
      setErr(t.updateError);
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm(t.deleteConfirm)) return;
    setErr(null);
    setBusyId(id);
    try {
      const res = await fetch(`/api/reports/${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!res.ok) throw new Error(String(res.status));
      setReports((prev) => prev.filter((r) => r.id !== id));
    } catch {
      setErr(t.loadError);
    } finally {
      setBusyId(null);
    }
  };

  const copyDraft = async (r: RoadReport) => {
    const d = formatReportDraft(r, locale);
    try {
      await navigator.clipboard.writeText(`${d.subject}\n\n${d.body}`);
      setCopiedId(r.id);
      setTimeout(() => setCopiedId((cur) => (cur === r.id ? null : cur)), 1800);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="rboard" data-ui>
      <div className="summary rboard__stats">
        <div data-reveal data-tilt="5" data-spot style={rv(0)}>
          <b>{counts.total}</b>
          <span>{t.statTotal}</span>
        </div>
        <div data-reveal data-tilt="5" data-spot style={rv(60)}>
          <b>{counts.new}</b>
          <span>{t.statNew}</span>
        </div>
        <div data-reveal data-tilt="5" data-spot style={rv(120)}>
          <b>{counts.in_progress}</b>
          <span>{t.statProgress}</span>
        </div>
        <div data-reveal data-tilt="5" data-spot style={rv(180)}>
          <b>{counts.done}</b>
          <span>{t.statDone}</span>
        </div>
      </div>

      <div className="rboard__bar" data-reveal style={rv(100)}>
        <div className="seg rboard__filters" role="group" aria-label={t.statusLabel}>
          <button type="button" data-on={filter === "all"} onClick={() => setFilter("all")}>
            {t.filterAll} ({counts.total})
          </button>
          {STATUSES.map((s) => (
            <button key={s} type="button" data-on={filter === s} onClick={() => setFilter(s)}>
              {reportStatusLabel(s, locale)} ({counts[s]})
            </button>
          ))}
        </div>

        <Link href={`/${locale}/demo`} className="btn btn--sm">
          {t.newBtn}
        </Link>
      </div>

      {err && (
        <p className="rf__msg rf__msg--err" role="alert">
          {err}
        </p>
      )}

      {visible.length === 0 ? (
        <div className="rboard__empty" data-reveal style={rv(140)}>
          <strong>{t.emptyTitle}</strong>
          <p>{t.emptyBody}</p>
          <Link href={`/${locale}/demo`} className="btn btn--sm">
            {t.newBtn}
          </Link>
        </div>
      ) : (
        <ol className="rboard__list">
          {visible.map((r) => {
            const draft = formatReportDraft(r, locale);
            const maps = mapLinks(r.location.lat, r.location.lng);
            return (
              <li key={r.id} className="rrow" data-tilt="2.5" data-tilt-scale="sm" data-spot>
                <div className="rrow__media">
                  {r.thumbnail ? (
                    <img src={r.thumbnail} alt={r.location.address || r.photoName} width={240} height={180} />
                  ) : (
                    <div className="rrow__nothumb">—</div>
                  )}
                </div>

                <div className="rrow__body">
                  <div className="rrow__top">
                    <strong className="rrow__id">{r.id}</strong>
                    <span className={`chip ${r.source === "live" ? "chip--live" : "chip--demo"}`}>
                      {r.source === "live" ? "LIVE" : "CONTOH"}
                    </span>
                    <span className={`chip rstatus rstatus--${r.status}`}>
                      {reportStatusLabel(r.status, locale)}
                    </span>
                    <span className="rrow__date">
                      {t.createdLabel}: {fmtDate(r.createdAt)}
                    </span>
                  </div>

                  <p className="rrow__loc">
                    <b>{r.location.address || `${r.location.lat}, ${r.location.lng}`}</b>
                    {maps && (
                      <span className="rrow__maps">
                        {" · "}
                        <a href={maps.osm} target="_blank" rel="noreferrer noopener">
                          {t.openOsm}
                        </a>
                        {" · "}
                        <a href={maps.gmaps} target="_blank" rel="noreferrer noopener">
                          {t.openGmaps}
                        </a>
                      </span>
                    )}
                  </p>

                  <p className="rrow__meta">
                    {r.classes.map((c) => (
                      <span key={c} className="swatch" style={{ marginRight: 10 }}>
                        <i style={{ background: CLASS_META[c].color }} />
                        <b>{c}</b> {CLASS_META[c][locale]}
                      </span>
                    ))}
                    <span>
                      {pct(r.areaRatio, 1, locale)} · {r.instanceCount} instance
                      {r.worstSeverity ? ` · ${verdictLabel(r.worstSeverity, locale)}` : ""}
                    </span>
                  </p>

                  {r.notes && <p className="rrow__notes">{r.notes}</p>}
                  {(r.reporter.name || r.reporter.contact) && (
                    <p className="rrow__reporter">
                      {t.reporterLabel}: {r.reporter.name || "—"}
                      {r.reporter.contact ? ` · ${r.reporter.contact}` : ""}
                    </p>
                  )}

                  <div className="rrow__actions">
                    <label className="rrow__status">
                      <span>{t.statusLabel}</span>
                      <select
                        value={r.status}
                        disabled={busyId === r.id}
                        onChange={(e) => void changeStatus(r.id, e.target.value as ReportStatus)}
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {reportStatusLabel(s, locale)}
                          </option>
                        ))}
                      </select>
                    </label>
                    <a href={draft.mailto} className="btn btn--sm btn--outline">
                      {t.emailDraft}
                    </a>
                    <a
                      href={draft.whatsapp}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="btn btn--sm btn--outline"
                    >
                      {t.waDraft}
                    </a>
                    <button
                      type="button"
                      className="btn btn--sm btn--outline"
                      onClick={() => void copyDraft(r)}
                    >
                      {copiedId === r.id ? t.copied : t.copyDraft}
                    </button>
                    <button
                      type="button"
                      className="btn btn--sm btn--outline rrow__del"
                      disabled={busyId === r.id}
                      onClick={() => void remove(r.id)}
                    >
                      {t.deleteBtn}
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      <p className="wsnote rboard__note" data-reveal style={rv(160)}>{t.storageNote}</p>
    </div>
  );
}
