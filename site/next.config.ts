import type { NextConfig } from "next";

export default {
  trailingSlash: true,
  poweredByHeader: false,
  // A draft holds the code of every added icon
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  outputFileTracingIncludes: { "/*": ["./content/notes/*"] },
} satisfies NextConfig;
