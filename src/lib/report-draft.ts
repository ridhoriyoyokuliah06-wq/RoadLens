import type { Locale } from "@/i18n/config";
import { CLASS_META } from "./samples";
import { AUTHORITY_EMAIL, AUTHORITY_NAME, AUTHORITY_WA } from "./site";
import type { DamageClass, ReportStatus, RoadReport, Severity } from "./types";
import { pct, verdictLabel } from "./ui";

export function mapLinks(lat: number | null, lng: number | null): { osm: string; gmaps: string } | null {
  if (lat === null || lng === null) return null;
  const q = `${lat.toFixed(6)},${lng.toFixed(6)}`;
  return {
    osm: `https://www.openstreetmap.org/?mlat=${lat.toFixed(6)}&mlon=${lng.toFixed(6)}#map=18/${lat.toFixed(6)}/${lng.toFixed(6)}`,
    gmaps: `https://www.google.com/maps?q=${encodeURIComponent(q)}`,
  };
}

export function reportStatusLabel(status: ReportStatus, locale: Locale): string {
  const map: Record<ReportStatus, Record<Locale, string>> = {
    new: { id: "Baru", en: "New" },
    verified: { id: "Diverifikasi", en: "Verified" },
    in_progress: { id: "Dikerjakan", en: "In progress" },
    done: { id: "Selesai", en: "Resolved" },
  };
  return map[status][locale];
}

export function formatReportDraft(
  r: Pick<
    RoadReport,
    "id" | "source" | "classes" | "instanceCount" | "areaRatio" | "worstSeverity" | "location" | "reporter" | "notes"
  >,
  locale: Locale,
): { subject: string; body: string; mailto: string; whatsapp: string } {
  const clsNames =
    r.classes.length > 0
      ? r.classes.map((c: DamageClass) => `${c} (${CLASS_META[c][locale]})`).join(", ")
      : "—";
  const sev = r.worstSeverity ? verdictLabel(r.worstSeverity as Severity, locale) : "—";
  const maps = mapLinks(r.location.lat, r.location.lng);
  const locLine = r.location.address || "—";
  const coordLine =
    r.location.lat !== null && r.location.lng !== null
      ? `${r.location.lat.toFixed(6)}, ${r.location.lng.toFixed(6)}`
      : "—";
  const sourceNote =
    r.source === "live"
      ? locale === "id"
        ? "LIVE (inferensi model)"
        : "LIVE (model inference)"
      : locale === "id"
        ? "CONTOH (simulasi tampilan, belum inferensi model)"
        : "SAMPLE (stored example, not live inference)";

  const subject =
    locale === "id"
      ? `[RoadLens] Laporan Kerusakan Jalan ${r.id} — ${locLine}`
      : `[RoadLens] Road Damage Report ${r.id} — ${locLine}`;

  const lines =
    locale === "id"
      ? [
          `Yth. ${AUTHORITY_NAME},`,
          "",
          "Berikut laporan awal kerusakan jalan dari sistem RoadLens:",
          `- Nomor tiket: ${r.id}`,
          `- Lokasi: ${locLine}`,
          `- Koordinat GPS: ${coordLine}`,
          maps ? `- Peta: ${maps.gmaps}` : "",
          `- Jenis kerusakan: ${clsNames}`,
          `- Jumlah temuan: ${r.instanceCount}`,
          `- Luas permukaan terdampak: ${pct(r.areaRatio, 1, locale)}`,
          `- Prioritas penanganan awal: ${sev}`,
          `- Sumber analisis: ${sourceNote}`,
          r.notes ? `- Catatan: ${r.notes}` : "",
          r.reporter.name ? `- Pelapor: ${r.reporter.name}${r.reporter.contact ? ` (${r.reporter.contact})` : ""}` : "",
          "",
          "Catatan: hasil ini merupakan identifikasi awal dan tidak menggantikan inspeksi teknis lapangan.",
        ]
      : [
          "Dear Road Maintenance Authority,",
          "",
          "Initial road damage report generated via RoadLens:",
          `- Ticket ID: ${r.id}`,
          `- Location: ${locLine}`,
          `- GPS coordinates: ${coordLine}`,
          maps ? `- Map: ${maps.gmaps}` : "",
          `- Damage classes: ${clsNames}`,
          `- Findings count: ${r.instanceCount}`,
          `- Damaged surface share: ${pct(r.areaRatio, 1, locale)}`,
          `- Initial handling status: ${sev}`,
          `- Analysis source: ${sourceNote}`,
          r.notes ? `- Notes: ${r.notes}` : "",
          r.reporter.name ? `- Reporter: ${r.reporter.name}${r.reporter.contact ? ` (${r.reporter.contact})` : ""}` : "",
          "",
          "Note: this is a preliminary screening output and does not replace on-site engineering inspection.",
        ];

  const body = lines.filter((l, i) => l !== "" || lines[i - 1] !== "").join("\n");
  return {
    subject,
    body,
    mailto: `mailto:${AUTHORITY_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
    whatsapp: `https://wa.me/${AUTHORITY_WA}?text=${encodeURIComponent(`${subject}\n\n${body}`)}`,
  };
}
