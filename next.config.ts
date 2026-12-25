import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    globalNotFound: true,
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=(self)" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/", destination: "/id", permanent: false },
      { source: "/riset", destination: "/id/riset", permanent: false },
      { source: "/riset/:path*", destination: "/id/riset/:path*", permanent: false },
      { source: "/demo", destination: "/id/demo", permanent: false },
      { source: "/laporan", destination: "/id/laporan", permanent: false },
      { source: "/tentang", destination: "/id/tentang", permanent: false },
    ];
  },
};

export default nextConfig;
