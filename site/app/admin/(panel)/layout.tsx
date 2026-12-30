import { preload } from "react-dom";
import { AdminApp } from "@/components/admin/AdminApp";
import { startAddress } from "@/constants/adminPath";
import { requireAdmin } from "@/lib/auth";

// The whole admin runs in the browser. It is in the layout because Next makes a page anew when its address changes,
// and the edits that are not saved yet would be lost.
export default async function PanelLayout() {
  await requireAdmin();

  // The data comes in together with the code, not after it
  preload(startAddress, { as: "fetch", crossOrigin: "anonymous" });

  return <AdminApp />;
}
