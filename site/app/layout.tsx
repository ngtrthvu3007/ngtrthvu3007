import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { ScrollEffects } from "@/components/ScrollEffects";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { live, site } from "@/constants/site";
import { messages } from "@/lib/messages";
import { FuseProvider } from "@/tw-fuse/provider";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: messages.meta.title,
  authors: [{ name: site.author, url: site.url }],
  robots: live ? { index: true, follow: true, "max-image-preview": "large" } : { index: false },
  icons: {
    icon: { url: "/favicon.ico", type: "image/x-icon" },
    apple: { url: "/img/apple-touch-icon.png", sizes: "180x180" },
  },
  manifest: "/site.webmanifest",
};

export const viewport: Viewport = { colorScheme: "light", themeColor: "#f7f6f3" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang={messages.locale.lang}
      className={`${geist.variable} ${mono.variable} scroll-pt-8`}
      suppressHydrationWarning>
      <body className="leading-[1.7] antialiased">
        <FuseProvider>
          <div
            className="reading-progress fixed inset-x-0 top-0 z-40 h-0.75 origin-left bg-primary"
            aria-hidden="true"
          />
          <a
            href="#main"
            className="fixed -top-20 left-4 z-50 rounded-md bg-foreground px-4 py-3 text-background focus:top-4">
            {messages.nav.skip}
          </a>
          <SiteHeader />
          <main id="main" className="column">
            {children}
          </main>
          <SiteFooter />
          <ScrollEffects />
        </FuseProvider>
      </body>
    </html>
  );
}
