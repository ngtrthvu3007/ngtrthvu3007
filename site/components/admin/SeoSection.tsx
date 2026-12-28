"use client";
import { Tag } from "antd";
import { adminMessages } from "@/constants/adminMessages";
import type { SeoPage, SeoValues } from "@/types/seo";
import { fallbackSeo, seoProblems } from "@/utils/seo";
import { AdminSection } from "./AdminSection";
import { useDraft } from "./DraftProvider";
import { Fields } from "./Fields";
import { seoFields } from "./SeoPages";
import { SeoPreview } from "./SeoPreview";

type SeoSectionProps = { page: SeoPage; onChange: (values: Partial<SeoValues>) => void };

// The SEO of a page that keeps it itself: a note or a project
export function SeoSection({ page, onChange }: SeoSectionProps) {
  const { site } = useDraft().seo;

  return (
    <div id="seo" className="scroll-mt-32">
      <AdminSection title={adminMessages.seo.screen}>
        <div className="mb-5 flex flex-wrap gap-1.5 empty:hidden">
          {seoProblems(page, [page], site).map((found) => (
            <Tag key={found} color="warning" className="m-0">
              {found}
            </Tag>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          <Fields fields={seoFields(page.values, fallbackSeo(page, site))} onChange={onChange} />
          <SeoPreview page={page} site={site} />
        </div>
      </AdminSection>
    </div>
  );
}
