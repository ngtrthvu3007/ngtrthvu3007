import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { messages } from "@/constants/messages";
import { live, site } from "@/constants/site";
import { getSiteData } from "@/lib/siteStore";
import { FuseProvider } from "@/tw-fuse/provider";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getSiteData();
  return {
    metadataBase: new URL(site.url),
    title: messages.meta.title,
    authors: [{ name: seo.site.person, url: site.url }],
    robots: live && seo.site.live ? { index: true, follow: true, "max-image-preview": "large" } : { index: false },
    icons: {
      icon: { url: seo.site.icon },
      apple: { url: "/img/apple-touch-icon.png", sizes: "180x180" },
    },
    manifest: "/site.webmanifest",
  };
}

export async function generateViewport(): Promise<Viewport> {
  const { colors } = await getSiteData();
  return { colorScheme: "light", themeColor: colors.public.light.background };
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang={messages.locale.lang}
      data-mode="light"
      className={`${geist.variable} ${mono.variable} scroll-pt-8`}
      suppressHydrationWarning>
      <body className="leading-[1.7] antialiased">
        <FuseProvider>{children}</FuseProvider>
      </body>
    </html>
  );
}
