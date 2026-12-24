import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import type { ReactNode } from "react";
import { AdminTheme } from "@/components/admin/AdminTheme";
import { adminMessages } from "@/lib/adminMessages";
import { ModeScript } from "@/tw-fuse/provider";

export const metadata: Metadata = { title: adminMessages.title, robots: { index: false, follow: false } };

export const viewport: Viewport = {
  colorScheme: "light dark",
};

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <>
      <ModeScript nonce={nonce} />
      <AdminTheme>{children}</AdminTheme>
    </>
  );
}
