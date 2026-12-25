import { ImageResponse } from "next/og";

export const alt = "RoadLens — Segmentasi kerusakan jalan pada cuaca cerah / Road damage segmentation in clear weather";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Gambar pratinjau Open Graph (1200x630).
 * Menggunakan warna palet stone + blueprint tanpa foto berlisensi CC BY-SA.
 */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#dfdedb",
          display: "flex",
          position: "relative",
          fontFamily: "sans-serif",
          color: "#26251e",
        }}
      >
        {/* bidang kiri: tipografi utama */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "64px 64px 64px 72px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", fontSize: 32, fontWeight: 700, letterSpacing: "-0.03em" }}>
            RoadLens<span style={{ color: "#2456d6" }}>.</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <div
              style={{
                fontSize: 78,
                fontWeight: 700,
                lineHeight: 0.96,
                letterSpacing: "-0.04em",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <span>Kerusakan jalan</span>
              <span>dari satu foto.</span>
            </div>
            <div
              style={{
                fontSize: 28,
                lineHeight: 1.35,
                color: "#3c3a32",
                maxWidth: 640,
                display: "flex",
              }}
            >
              Road damage segmentation in clear weather · YOLO26n-seg · PDD2026
            </div>
          </div>

          <div style={{ display: "flex", gap: 20, fontSize: 20, color: "#494740", fontWeight: 600 }}>
            <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ width: 12, height: 12, background: "#2456d6", display: "flex" }} /> DEP
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ width: 12, height: 12, background: "#0f7360", display: "flex" }} /> RUT
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ width: 12, height: 12, background: "#5c6626", display: "flex" }} /> UPH
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ width: 12, height: 12, background: "#a02c2c", display: "flex" }} /> POT
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ width: 12, height: 12, background: "#a9660f", display: "flex" }} /> PAT
            </span>
          </div>
        </div>

        {/* bidang kanan: blok aksen biru + motif marka jalan */}
        <div
          style={{
            width: 300,
            background: "#2456d6",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "56px 0",
            position: "relative",
          }}
        >
          <div style={{ width: 20, height: 84, background: "#e9e8e4", display: "flex" }} />
          <div style={{ width: 20, height: 84, background: "#e9e8e4", display: "flex" }} />
          <div style={{ width: 20, height: 84, background: "#e9e8e4", display: "flex" }} />
          <div style={{ width: 20, height: 84, background: "#e9e8e4", display: "flex" }} />
        </div>
      </div>
    ),
    { ...size },
  );
}
