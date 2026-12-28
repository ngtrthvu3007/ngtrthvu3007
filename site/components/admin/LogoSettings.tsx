"use client";
import { adminMessages } from "@/constants/adminMessages";
import { Fields } from "./Fields";
import { useDraft } from "./DraftProvider";
import { SiteBrand } from "./SiteBrand";

const { master: text } = adminMessages;

export function LogoSettings() {
  const { master, updateMaster } = useDraft();
  const [logo] = master.logo.items;

  return (
    <div className="flex max-w-104 flex-col gap-6">
      <div className="rounded-md border border-border px-5 py-4">
        <SiteBrand />
      </div>
      <Fields
        fields={[
          {
            name: "icon",
            label: text.logoPicture,
            value: logo?.icon,
            from: "icons",
            placeholder: text.logoOriginal,
            hint: text.logoPictureHint,
          },
          { name: "label", label: text.logoName, value: logo?.label, required: true },
          { name: "detail", label: text.logoEnding, value: logo?.detail, hint: text.logoEndingHint },
        ]}
        onChange={(values) => updateMaster("logo", (items) => items.map((item) => ({ ...item, ...values })))}
      />
    </div>
  );
}
