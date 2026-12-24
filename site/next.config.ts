import type { NextConfig } from "next";

export default {
  trailingSlash: true,
  poweredByHeader: false,
  outputFileTracingIncludes: { "/*": ["./content/notes/*"] },
} satisfies NextConfig;
