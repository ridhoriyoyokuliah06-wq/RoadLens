"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dict";
import { formatReportDraft } from "@/lib/report-draft";
import type { DamageClass, RoadReport, Severity } from "@/lib/types";

type Props = {
  locale: Locale;
  t: Dict["report"];
  source: "sample" | "live";
  model: string;
  variant: "baseline" | "improved";
  photoName: string;
  classes: DamageClass[];
  instanceCount: number;
  areaRatio: number;
  worstSeverity: Severity | null;
  initialGps: { lat: number; lng: number } | null;
  getThumbnail: () => Promise<string>;
};

export function ReportForm({
  locale,
  t,
  source,
  model,
  variant,
  photoName,
  classes,
  instanceCount,
  areaRatio,
  worstSeverity,
  initialGps,
  getThumbnail,
}: Props) {
  const [address, setAddress] = useState("");
  const [lat, setLat] = useState(initialGps ? String(initialGps.lat) : "");
  const [lng, setLng] = useState(initialGps ? String(initialGps.lng) : "");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [notes, setNotes] = useState("");
  const [gpsMsg, setGpsMsg] = useState<{ kind: "ok" | "err" | "exif"; text: string } | null>(
    initialGps ? { kind: "exif", text: t.exifFound } : null,
  );
  const [gpsBusy, setGpsBusy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [created, setCreated] = useState<RoadReport | null>(null);
  const [copied, setCopied] = useState(false);

  /* Sinkronkan bila pengguna mengunggah foto baru dengan GPS EXIF */
  useEffect(() => {
    if (initialGps) {
      setLat(String(initialGps.lat));
      setLng(String(initialGps.lng));
      setGpsMsg({ kind: "exif", text: t.exifFound });
    }
  }, [initialGps, t.exifFound]);

  /* Reset tiket sukses bila foto/sumber berubah */
  useEffect(() => {
    setCreated(null);
    setErr(null);
  }, [photoName, source, instanceCount]);

  const pickGps = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGpsMsg({ kind: "err", text: t.gpsDenied });
      return;
    }
    setGpsBusy(true);
    setGpsMsg(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toFixed(6));
        setLng(pos.coords.longitude.toFixed(6));
        setGpsMsg({ kind: "ok", text: t.gpsOk });
        setGpsBusy(false);
      },
      () => {
        setGpsMsg({ kind: "err", text: t.gpsDenied });
        setGpsBusy(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 },
    );
  };

  const previewDraft = formatReportDraft(
    {
      id: created?.id ?? "DRAF",
      source,
      classes,
      instanceCount,
      areaRatio,
      worstSeverity,
      location: {
        address: address.trim(),
        lat: lat.trim() ? Number(lat) : null,
        lng: lng.trim() ? Number(lng) : null,
      },
      reporter: { name: name.trim(), contact: contact.trim() },
      notes: notes.trim(),
    },
    locale,
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`${previewDraft.subject}\n\n${previewDraft.body}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked */
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);

    const parsedLat = lat.trim() === "" ? null : Number(lat.trim());
    const parsedLng = lng.trim() === "" ? null : Number(lng.trim());
    if (
      (parsedLat !== null && (!Number.isFinite(parsedLat) || parsedLat < -90 || parsedLat > 90)) ||
      (parsedLng !== null && (!Number.isFinite(parsedLng) || parsedLng < -180 || parsedLng > 180))
    ) {
      setErr(t.errCoord);
      return;
    }
    if (!address.trim() && (parsedLat === null || parsedLng === null)) {
      setErr(t.errLocation);
      return;
    }

    setSubmitting(true);
    try {
      const thumbnail = await getThumbnail();
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source,
          model,
          variant,
          photoName,
          thumbnail,
          classes,
          instanceCount,
          areaRatio,
          worstSeverity,
          location: {
            address: address.trim(),
            lat: parsedLat,
            lng: parsedLng,
          },
          reporter: {
            name: name.trim(),
            contact: contact.trim(),
          },
          notes: notes.trim(),
        }),
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => ({}))) as { error?: string };
        setErr(
          j.error === "location_required"
            ? t.errLocation
            : j.error === "invalid_coordinates"
              ? t.errCoord
              : t.errSave,
        );
        return;
      }
      const data = (await res.json()) as { report: RoadReport };
      setCreated(data.report);
    } catch {
      setErr(t.errSave);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="panel panel--paper reportform" data-ui data-reveal>
      <h3>
        {t.formTitle}
        <span className={`chip ${source === "live" ? "chip--live" : "chip--demo"}`}>
          {source === "live" ? "LIVE" : "CONTOH"}
        </span>
      </h3>
      <p className="reportform__lead">{t.formLead}</p>
      {source === "sample" && <p className="reportform__warn">{t.sourceSampleWarn}</p>}

      {created ? (
        <div className="reportform__done" role="status" aria-live="polite">
          <div>
            <strong>{t.successTitle}</strong>
            <span className="reportform__ticket">{created.id}</span>
          </div>
          <div className="resact">
            <Link href={`/${locale}/laporan`} className="btn btn--sm">
              {t.viewAll}
            </Link>
            <a href={previewDraft.mailto} className="btn btn--sm btn--outline">
              {t.emailDraft}
            </a>
            <a
              href={previewDraft.whatsapp}
              target="_blank"
              rel="noreferrer noopener"
              className="btn btn--sm btn--outline"
            >
              {t.waDraft}
            </a>
            <button type="button" className="btn btn--sm btn--outline" onClick={() => void handleCopy()}>
              {copied ? t.copied : t.copyDraft}
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={(e) => void handleSubmit(e)} className="reportform__grid">
          <div className="rf__field rf__full">
            <label htmlFor="rf-address">{t.addressLabel}</label>
            <input
              id="rf-address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder={t.addressPlaceholder}
              maxLength={240}
            />
          </div>

          <div className="rf__field">
            <label htmlFor="rf-lat">{t.latLabel}</label>
            <input
              id="rf-lat"
              type="number"
              step="any"
              value={lat}
              onChange={(e) => setLat(e.target.value)}
              placeholder="-6.902500"
            />
          </div>

          <div className="rf__field">
            <label htmlFor="rf-lng">{t.lngLabel}</label>
            <input
              id="rf-lng"
              type="number"
              step="any"
              value={lng}
              onChange={(e) => setLng(e.target.value)}
              placeholder="107.618600"
            />
          </div>

          <div className="rf__full rf__gpsrow">
            <button type="button" className="btn btn--sm btn--outline" onClick={pickGps} disabled={gpsBusy}>
              {gpsBusy ? t.gpsLoading : t.gpsBtn}
            </button>
            {gpsMsg && (
              <span className={gpsMsg.kind === "err" ? "rf__msg rf__msg--err" : "rf__msg"}>{gpsMsg.text}</span>
            )}
          </div>

          <div className="rf__field">
            <label htmlFor="rf-name">{t.nameLabel}</label>
            <input
              id="rf-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={80}
            />
          </div>

          <div className="rf__field">
            <label htmlFor="rf-contact">{t.contactLabel}</label>
            <input
              id="rf-contact"
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              maxLength={120}
            />
          </div>

          <div className="rf__field rf__full">
            <label htmlFor="rf-notes">{t.notesLabel}</label>
            <textarea
              id="rf-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.notesPlaceholder}
              maxLength={600}
            />
          </div>

          {err && (
            <p className="rf__full rf__msg rf__msg--err" role="alert">
              {err}
            </p>
          )}

          <div className="rf__full resact" style={{ paddingTop: 4 }}>
            <button type="submit" className="btn btn--sm" disabled={submitting}>
              {submitting ? t.submitting : t.submitBtn}
            </button>
            <a href={previewDraft.mailto} className="btn btn--sm btn--outline">
              {t.emailDraft}
            </a>
            <button type="button" className="btn btn--sm btn--outline" onClick={() => void handleCopy()}>
              {copied ? t.copied : t.copyDraft}
            </button>
            <Link href={`/${locale}/laporan`} className="btn btn--sm btn--outline">
              {t.viewAll}
            </Link>
          </div>
        </form>
      )}
    </section>
  );
}
