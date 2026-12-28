import { notFound } from "next/navigation";
import { AdminScreen } from "@/components/admin/AdminScreen";
import { MasterTabs } from "@/components/admin/MasterTabs";
import { adminMessages } from "@/lib/adminMessages";
import { isMasterTab } from "@/lib/masterData";

const { master: text } = adminMessages;

export default async function MasterScreen({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  if (!isMasterTab(type)) notFound();

  return (
    <AdminScreen title={text.title} lead={text.lead} saves>
      <MasterTabs type={type} />
    </AdminScreen>
  );
}
