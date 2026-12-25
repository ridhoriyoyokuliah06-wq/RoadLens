import type { Metadata } from "next";
import Link from "next/link";
import { Libre_Franklin, Source_Serif_4 } from "next/font/google";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const display = Libre_Franklin({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-display",
  display: "swap",
});

const text = Source_Serif_4({
  subsets: ["latin"],
  weight: ["400", "600"],
  style: ["normal", "italic"],
  variable: "--font-text",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "404 — Halaman tidak ditemukan / Page not found · RoadLens",
  description: "Alamat yang Anda buka tidak tersedia di RoadLens.",
};

/**
 * Halaman 404 global untuk URL yang tidak cocok dengan rute mana pun (termasuk locale tak dikenal).
 */
export default function GlobalNotFound() {
  return (
    <html lang="id" className={`${display.variable} ${text.variable}`}>
      <body>
        <main
          style={{
            minHeight: "100svh",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "48px var(--gutter)",
            maxWidth: 760,
            marginInline: "auto",
            gap: 20,
          }}
        >
          <p
            style={{
              fontFamily: "var(--font-display), sans-serif",
              fontWeight: 700,
              fontSize: "0.9375rem",
              letterSpacing: "-0.03em",
            }}
          >
            RoadLens<span style={{ color: "var(--accent)" }}>.</span>
          </p>
          <h1 style={{ fontSize: "clamp(2.25rem, 6vw, 3.75rem)" }}>
            404 — Halaman tidak ditemukan
          </h1>
          <p style={{ color: "var(--ink-soft)", maxWidth: "56ch" }}>
            Alamat yang Anda buka tidak tersedia atau sudah dipindahkan.{" "}
            <span lang="en">The address you requested does not exist on this site.</span>
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 8 }}>
            <Link href="/id" className="btn">
              Beranda / Home
            </Link>
            <Link href="/id/demo" className="btn btn--ghost">
              Detektor / Detector
            </Link>
            <Link href="/id/riset" className="btn btn--ghost">
              Riset / Research
            </Link>
          </div>
          <p
            style={{
              marginTop: 12,
              fontFamily: "var(--font-display), sans-serif",
              fontSize: "0.875rem",
              color: "var(--muted)",
              display: "flex",
              flexWrap: "wrap",
              gap: "8px 18px",
            }}
          >
            <Link href="/id/riset/dataset" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>
              Dataset
            </Link>
            <Link href="/id/riset/hasil" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>
              Hasil / Results
            </Link>
            <Link href="/id/tentang" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>
              Tentang / About
            </Link>
            <Link href="/en" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>
              English
            </Link>
          </p>
        </main>
      </body>
    </html>
  );
}
