import { notFound } from "next/navigation";
import { AdminScreen } from "@/components/admin/AdminScreen";
import { MasterTabs } from "@/components/admin/MasterTabs";
import { adminMessages } from "@/constants/adminMessages";
import { isMasterTab } from "@/utils/masterData";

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
