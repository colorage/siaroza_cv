import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    globalNotFound: true,
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/:locale(en|by|pl)/work/game-thumbnails",
        destination: "/:locale/work/streaming-thumbnails",
        permanent: true,
      },
    ];
  },
  outputFileTracingIncludes: {
    "/media/*": ["./content/vault/**/*"],
    "/media/**": ["./content/vault/**/*"],
    "/*": ["./content/vault/**/*.md"],
  },
};

export default nextConfig;
