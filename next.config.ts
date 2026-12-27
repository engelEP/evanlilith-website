import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

import {
  defaultLocale,
  internalPath,
  localePath,
  PAGES,
} from "./src/i18n/config";
import { storageRemotePattern } from "./src/lib/storage-url";

/**
 * Everything is served from this origin. Inline scripts stay allowed because
 * Next.js needs them and the alternative, a nonce, would make every page
 * dynamic. Add a source here before loading anything from another origin.
 */
function contentSecurityPolicy(isDevelopment: boolean): string {
  return [
    "default-src 'self'",
    // React uses `eval` for debugging, only in development.
    `script-src 'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self'${isDevelopment ? " ws:" : ""}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}

function securityHeaders(isDevelopment: boolean) {
  return [
    {
      key: "Content-Security-Policy",
      value: contentSecurityPolicy(isDevelopment),
    },
    // For browsers without `frame-ancestors`.
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
    },
    // Two years. Browsers ignore it over plain HTTP, so localhost is safe.
    { key: "Strict-Transport-Security", value: "max-age=63072000" },
  ];
}

/*
 * Next.js keeps cached database reads across builds. This value, shared by the
 * processes of one build, makes every build and deployment read again.
 */
process.env.CONTENT_CACHE_VERSION ??= Date.now().toString(36);

const storageUrl = process.env.STORAGE_PUBLIC_URL?.trim();

/** Every page, and what is inside them. */
const PATHS = [
  [PAGES.home, ""],
  [PAGES.catalog, ""],
  [PAGES.catalog, ":slug"],
] as const;

const nextConfig = (phase: string): NextConfig => ({
  env: { CONTENT_CACHE_VERSION: process.env.CONTENT_CACHE_VERSION },
  images: {
    remotePatterns: storageUrl ? [storageRemotePattern(storageUrl)] : [],
  },
  poweredByHeader: false,
  // CLAUDE.md is maintained by hand, so `next dev` must not generate agent files.
  agentRules: false,
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
  experimental: {
    // The root layout lives under [locale], so unmatched URLs need their own document.
    globalNotFound: true,
    agentUpgrade: false,
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders(phase === PHASE_DEVELOPMENT_SERVER),
      },
    ];
  },
  async rewrites() {
    return PATHS.map(([page, item]) => ({
      source: localePath(defaultLocale, page, item),
      destination: internalPath(page, item),
    }));
  },
  async redirects() {
    return PATHS.map(([page, item]) => ({
      source: internalPath(page, item),
      destination: localePath(defaultLocale, page, item),
      permanent: true,
    }));
  },
});

export default nextConfig;
