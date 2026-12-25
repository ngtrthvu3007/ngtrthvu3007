import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ColorsProvider } from "@/components/admin/ColorsProvider";
import { MasterDataProvider } from "@/components/admin/MasterDataProvider";
import { requireAdmin } from "@/lib/auth";
import { readImages } from "@/lib/images";
import { masterData } from "@/lib/masterData";

// ponytail: only this layout checks the sign-in; check in every page and action once there are drafts or saving
export default async function PanelLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  return (
    <MasterDataProvider initial={{ ...masterData, images: { ...masterData.images, items: await readImages() } }}>
      <ColorsProvider>
        <AdminShell>{children}</AdminShell>
      </ColorsProvider>
    </MasterDataProvider>
  );
}
