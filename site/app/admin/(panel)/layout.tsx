import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdmin } from "@/lib/auth";
import { storageReady } from "@/lib/storage";

export default async function PanelLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  return <AdminShell storageReady={storageReady}>{children}</AdminShell>;
}
