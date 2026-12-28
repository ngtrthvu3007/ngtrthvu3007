"use client";
import { adminMessages } from "@/lib/adminMessages";
import { Fields } from "./Fields";
import { useDraft } from "./DraftProvider";
import { SiteBrand } from "./SiteBrand";

const { master: text } = adminMessages;

export function LogoSettings() {
  const { master, updateMaster } = useDraft();
  const [{ label, detail, icon }] = master.logo.items;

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
            value: icon,
            from: "icons",
            placeholder: text.logoOriginal,
            hint: text.logoPictureHint,
          },
          { name: "label", label: text.logoName, value: label, required: true },
          { name: "detail", label: text.logoEnding, value: detail, hint: text.logoEndingHint },
        ]}
        onChange={(values) => updateMaster("logo", ([logo]) => [{ ...logo, ...values }])}
      />
    </div>
  );
}
