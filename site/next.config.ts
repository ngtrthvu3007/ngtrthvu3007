import type { NextConfig } from "next";
import { adminPath } from "./constants/adminPath";
import { site } from "./constants/site";

const securityHeaders = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'" },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
];

const noStore = [{ key: "Cache-Control", value: "no-store" }];

const { host } = new URL(site.url);

export default {
  trailingSlash: true,
  poweredByHeader: false,
  // With these two off, next dev does not write AGENTS.md
  agentRules: false,
  experimental: {
    agentUpgrade: false,
    serverActions: {
      // A draft holds the code of every added icon
      bodySizeLimit: "4mb",
      // Behind CloudFront the site hears the name of Amplify, and Next refuses to save for another one
      allowedOrigins: [host, `www.${host}`],
    },
  },
  headers: () => [
    { source: "/:path*", headers: securityHeaders },
    // Signing in sets cookies, which a cache in front of the site must never hand to somebody else
    { source: "/api/:path*", headers: noStore },
    { source: `${adminPath}login/:path*`, headers: noStore },
    // Dev chunks keep their address when their content changes, and Back or a restored tab takes the old one from the cache
    ...(process.env.NODE_ENV === "development" ? [{ source: "/_next/static/chunks/:path*", headers: noStore }] : []),
  ],
  // The address of the CV on the site before this one
  redirects: async () => [{ source: "/NguyenTranTheVu_Fullstack_CV.pdf", destination: site.cv, permanent: false }],
  outputFileTracingIncludes: { "/*": ["./content/notes/*"] },
} satisfies NextConfig;
