import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { adminMessages } from "@/constants/adminMessages";
import { ModeScript } from "@/tw-fuse/provider";

export const metadata: Metadata = { title: adminMessages.title, robots: { index: false, follow: false } };

export const viewport: Viewport = { colorScheme: "light dark" };

// Only the admin follows the chosen mode. The public site is always light.
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <ModeScript />
      {children}
    </>
  );
}
