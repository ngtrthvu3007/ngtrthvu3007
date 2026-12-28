import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ColorsProvider } from "@/components/admin/ColorsProvider";
import { DraftProvider } from "@/components/admin/DraftProvider";
import { SaveProvider } from "@/components/admin/SaveProvider";
import { requireAdmin } from "@/lib/auth";
import { readImages } from "@/lib/images";
import { getDraft } from "@/lib/siteStore";

// ponytail: the actions check the sign-in themselves, but of the pages only this layout does
export default async function PanelLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  const { data, ...state } = await getDraft();
  const { master, colors } = data;
  const images = { ...master.images, items: await readImages() };

  return (
    <ColorsProvider initial={colors}>
      <DraftProvider initial={{ ...data, master: { ...master, images } }}>
        <SaveProvider state={state}>
          <AdminShell>{children}</AdminShell>
        </SaveProvider>
      </DraftProvider>
    </ColorsProvider>
  );
}
