import type { MetadataRoute } from "next";
import { SITE_NAME } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} — Segmentasi Kerusakan Jalan`,
    short_name: SITE_NAME,
    description:
      "Deteksi dan segmentasi kerusakan jalan dari satu foto pada kondisi cuaca cerah (YOLO26n-seg, PDD2026).",
    start_url: "/id",
    display: "standalone",
    background_color: "#dfdedb",
    theme_color: "#2456d6",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
