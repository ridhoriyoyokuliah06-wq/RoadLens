"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main
      id="konten"
      tabIndex={-1}
      style={{
        minHeight: "72svh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "48px var(--gutter)",
        maxWidth: 720,
        marginInline: "auto",
        gap: 18,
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
      <h1 style={{ fontSize: "clamp(1.9rem, 5vw, 3rem)" }}>
        Terjadi gangguan / Something went wrong
      </h1>
      <p style={{ color: "var(--ink-soft)", maxWidth: "56ch" }}>
        Halaman ini gagal dimuat. Coba muat ulang bagian ini atau kembali ke beranda.{" "}
        <span lang="en">This page failed to render. Try again or return home.</span>
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 8 }}>
        <button type="button" className="btn" onClick={() => reset()}>
          Coba lagi / Try again
        </button>
        <Link href="/id" className="btn btn--ghost">
          Beranda / Home
        </Link>
      </div>
    </main>
  );
}
