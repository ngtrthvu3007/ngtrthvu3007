import { notFound } from "next/navigation";
import { AdminScreen } from "@/components/admin/AdminScreen";
import { CvUpload } from "@/components/admin/CvUpload";
import { MasterTabs } from "@/components/admin/MasterTabs";
import { adminMessages } from "@/constants/adminMessages";
import { requireAdmin } from "@/lib/auth";
import { findCvDay } from "@/lib/cv";
import { isMasterTab } from "@/utils/masterData";

const { master: text } = adminMessages;

export default async function MasterScreen({ params }: { params: Promise<{ type: string }> }) {
  await requireAdmin();

  const { type } = await params;

  if (!isMasterTab(type)) notFound();

  return (
    <AdminScreen title={text.title} lead={text.lead} saves>
      <MasterTabs type={type} />
      {type === "links" && <CvUpload savedDay={await findCvDay()} />}
    </AdminScreen>
  );
}
