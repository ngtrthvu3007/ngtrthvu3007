"use client";
import { findImageFile } from "@/utils/masterData";
import { Brand } from "../Brand";
import { useDraft } from "./DraftProvider";

// The logo as master data has it now
export function SiteBrand() {
  const { master } = useDraft();
  const [logo] = master.logo.items;
  return logo && <Brand name={logo.label} ending={logo.detail} image={findImageFile(master, logo)} />;
}
