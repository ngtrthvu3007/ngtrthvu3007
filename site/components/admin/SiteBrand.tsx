"use client";
import { fileIn } from "@/utils/masterData";
import { Brand } from "../Brand";
import { useDraft } from "./DraftProvider";

// The logo as master data has it now
export function SiteBrand() {
  const { master } = useDraft();
  const [logo] = master.logo.items;
  return logo && <Brand name={logo.label} ending={logo.detail} image={fileIn(master, logo)} />;
}
