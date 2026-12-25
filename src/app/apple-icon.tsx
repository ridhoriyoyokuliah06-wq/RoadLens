import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#e9e8e4",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
        }}
      >
        {/* aksen blueprint kiri */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: 22,
            background: "#2456d6",
          }}
        />
        {/* motif marka jalan putus-putus */}
        <div
          style={{
            position: "absolute",
            left: 44,
            top: 28,
            bottom: 28,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ width: 12, height: 28, background: "#26251e" }} />
          <div style={{ width: 12, height: 28, background: "#26251e" }} />
          <div style={{ width: 12, height: 28, background: "#26251e" }} />
        </div>
        <div
          style={{
            fontSize: 112,
            fontWeight: 700,
            color: "#26251e",
            marginLeft: 32,
            lineHeight: 1,
            display: "flex",
            alignItems: "baseline",
            fontFamily: "sans-serif",
            letterSpacing: "-0.05em",
          }}
        >
          R
          <div
            style={{
              width: 18,
              height: 18,
              background: "#2456d6",
              marginLeft: 4,
            }}
          />
        </div>
      </div>
    ),
    { ...size },
  );
}
