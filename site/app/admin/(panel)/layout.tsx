import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ColorsProvider } from "@/components/admin/ColorsProvider";
import { DraftProvider } from "@/components/admin/DraftProvider";
import { SaveProvider } from "@/components/admin/SaveProvider";
import { requireAdmin } from "@/lib/auth";
import { readImages } from "@/lib/images";
import { getDraft } from "@/lib/siteStore";

// Every page and action checks the sign-in too: a click in the admin asks for the page alone, without this layout
export default async function PanelLayout({ children }: { children: ReactNode }) {
  await requireAdmin();

  const { data, etag, published, problem } = await getDraft();
  const images = { ...data.master.images, items: await readImages() };
  const master = { ...data.master, images };

  return (
    <ColorsProvider initial={data.colors}>
      <DraftProvider initial={{ ...data, master }}>
        <SaveProvider state={{ etag, published, problem }}>
          <AdminShell>{children}</AdminShell>
        </SaveProvider>
      </DraftProvider>
    </ColorsProvider>
  );
}
