import { createRequire } from "module";

// @sentry/nextjs/config is CJS-only; named ESM import breaks under Node ("type": "module")
const require = createRequire(import.meta.url);
const { withSentryConfig } = require("@sentry/nextjs/config");

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  outputFileTracingIncludes: {
    "/*": ["./node_modules/@swc/helpers/**/*"]
  },
  poweredByHeader: false,
  productionBrowserSourceMaps: true,
  reactStrictMode: true,

  images: {
    unoptimized: false,
    formats: ["image/avif", "image/webp"],
    // SVG via /_next/image expands RCE surface (librsvg); serve .svg statically instead
    dangerouslyAllowSVG: false,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "equidico.fr",
        port: "",
      },
      {
        protocol: "https",
        hostname: "www.equidico.fr",
        port: "",
      },
    ],
  },

  typescript: {
    ignoreBuildErrors: process.env.VERCEL_ENV === "production",
  },

  env: {
    BASE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  },

  async rewrites() {
    const api = process.env.NEXT_API_URL;
    if (!api) return [];
    const base = api.replace(/\/$/, "");
    return [
      {
        source: "/api/:path*",
        destination: `${base}/:path*`,
      },
    ];
  },
};

export default withSentryConfig(nextConfig, {
  org: "dicodingo",
  project: "equidico-frontend",
  silent: !process.env.CI,
  widenClientFileUpload: true,
  // Skip upload when no auth token is configured (Docker/CI/local)
  sourcemaps: {
    disable: !process.env.SENTRY_AUTH_TOKEN,
  },
  // No tunnelRoute: avoids Sentry middleware-skip gap (GHSA-mchm-gjx6-7h55)
});
