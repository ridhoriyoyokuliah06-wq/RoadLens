import Link from "next/link";

/**
 * Halaman 404 di dalam segmen `[locale]` (mis. `/id/tidak-ada`).
 * Tidak membaca `params` karena komponen `not-found` tidak menerimanya,
 * jadi teks ditulis ringkas dwibahasa.
 */
export default function LocaleNotFound() {
  return (
    <main
      id="konten"
      tabIndex={-1}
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
        Halaman yang Anda cari tidak tersedia atau sudah dipindahkan.{" "}
        <span lang="en">The page you are looking for could not be found.</span>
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
  );
}
