import type { NextConfig } from "next";
import { COUNTS_PATH } from "./lib/paths";
import { embedHeaders, pageHeaders } from "./lib/securityHeaders";

const isDev = process.env.NODE_ENV === "development";

const EMBED_PATH = `${COUNTS_PATH}/embed`;

/**
 * Addresses the earlier Wix website gave out. The two "blank" pages were
 * its FAQ and its empty map page; the blog and the groups held only the
 * builder's sample posts, so they go to the nearest real page.
 */
const WIX_ADDRESSES = [
  { source: "/blank-1", destination: "/faq", permanent: true },
  { source: "/blank", destination: COUNTS_PATH, permanent: true },
  { source: "/groups", destination: "/programs", permanent: false },
  { source: "/group/:path*", destination: "/programs", permanent: false },
  { source: "/blog", destination: "/", permanent: false },
  { source: "/post/:path*", destination: "/", permanent: false },
];

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    optimizePackageImports: ["@phosphor-icons/react"],
  },
  async redirects() {
    return WIX_ADDRESSES;
  },
  async headers() {
    return [
      { source: `/((?!${EMBED_PATH.slice(1)}).*)`, headers: pageHeaders(isDev) },
      { source: EMBED_PATH, headers: embedHeaders(isDev) },
    ];
  },
};

export default config;
