"use client";

import { useEffect } from "react";

export default function GlobalError({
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
    <html lang="id">
      <body
        style={{
          margin: 0,
          minHeight: "100svh",
          background: "#dfdedb",
          color: "#26251e",
          fontFamily: "system-ui, -apple-system, sans-serif",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "48px 24px",
        }}
      >
        <main style={{ maxWidth: 680, marginInline: "auto", width: "100%" }}>
          <title>RoadLens — Gangguan / Error</title>
          <p style={{ fontWeight: 700, fontSize: 15, margin: "0 0 18px" }}>
            RoadLens<span style={{ color: "#2456d6" }}>.</span>
          </p>
          <h1 style={{ fontSize: "clamp(1.9rem, 5vw, 3rem)", lineHeight: 1.02, margin: "0 0 16px" }}>
            Terjadi gangguan sistem
          </h1>
          <p style={{ fontSize: 17, lineHeight: 1.55, color: "#3c3a32", margin: "0 0 24px" }}>
            Silakan coba muat ulang. Something went wrong; please try again.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            style={{
              background: "#2456d6",
              color: "#fff",
              border: 0,
              padding: "12px 22px",
              fontSize: 15,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Coba lagi / Try again
          </button>
        </main>
      </body>
    </html>
  );
}
