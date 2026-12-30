"use client";
import { notFound } from "next/navigation";
import { adminMessages } from "@/constants/adminMessages";
import { isMasterTab } from "@/utils/masterData";
import { AdminScreen } from "../AdminScreen";
import { CvUpload } from "../CvUpload";
import { MasterTabs } from "../MasterTabs";

const { master: text } = adminMessages;

type MasterScreenProps = { type: string; cvDay?: string; setCvDay: (day: string) => void };

export function MasterScreen({ type, cvDay, setCvDay }: MasterScreenProps) {
  if (!isMasterTab(type)) notFound();

  return (
    <AdminScreen title={text.title} lead={text.lead} saves>
      <MasterTabs type={type} />
      {type === "links" && <CvUpload day={cvDay} onSave={setCvDay} />}
    </AdminScreen>
  );
}
