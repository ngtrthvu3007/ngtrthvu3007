"use client";
import { WarningOutlined } from "@ant-design/icons";
import { useState } from "react";
import { adminMessages } from "@/constants/adminMessages";
import { limits } from "@/constants/seo";
import { shareImageSize, site as address } from "@/constants/site";
import type { SeoPage, SiteSeo } from "@/types/seo";
import { canShare, shownSeo } from "@/utils/seo";
import { fill } from "@/utils/text";

const { seo: text } = adminMessages;

// Search results cut at a length, not at the width of this panel
const cut = (long: string, limit: number) => (long.length > limit ? `${long.slice(0, limit - 1).trimEnd()}…` : long);

export function SeoPreview({ page, site }: { page: SeoPage; site: SiteSeo }) {
  const { title, description, shareTitle, shareText, image, imageAlt } = shownSeo(page, site);
  const [loaded, setLoaded] = useState({ image, width: 0, height: 0 });
  const { width, height } = shareImageSize;
  const wrongSize = loaded.width > 0 && loaded.image === image && (loaded.width !== width || loaded.height !== height);

  return (
    <div className="flex flex-col gap-4 text-sm/[1.5]">
      <figure>
        <figcaption className="mb-2 text-tiny text-muted-foreground">{text.inSearch}</figcaption>
        <div className="rounded-md border border-border bg-background p-4">
          {page.values.visible ? (
            <>
              <div className="flex items-center gap-2 text-tiny/[1.4]">
                <img src={site.icon} alt="" width="20" height="20" className="size-5" />
                <div className="min-w-0">
                  <p>{site.name}</p>
                  <p className="truncate text-muted-foreground">{address.url + page.path}</p>
                </div>
              </div>
              <p className="mt-2 text-base/[1.4] text-primary wrap-anywhere">{cut(title, limits.title)}</p>
              <p className="mt-1 text-muted-foreground wrap-anywhere">{cut(description, limits.description)}</p>
            </>
          ) : (
            <p className="text-muted-foreground">{text.hidden}</p>
          )}
        </div>
      </figure>
      <figure>
        <figcaption className="mb-2 text-tiny text-muted-foreground">{text.whenShared}</figcaption>
        <div className="overflow-hidden rounded-md border border-border bg-background">
          <img
            src={image}
            alt={imageAlt}
            width={width}
            height={height}
            onLoad={({ currentTarget: { naturalWidth, naturalHeight } }) =>
              setLoaded({ image, width: naturalWidth, height: naturalHeight })
            }
            className="aspect-1200/630 w-full object-cover"
          />
          <div className="p-4">
            <p className="text-tiny text-muted-foreground">{site.name}</p>
            <p className="font-medium wrap-anywhere">{cut(shareTitle, limits.title)}</p>
            <p className="text-muted-foreground wrap-anywhere">{cut(shareText, limits.description)}</p>
          </div>
        </div>
        {(wrongSize || !canShare(image)) && (
          <p role="status" className="mt-2 text-tiny text-warning">
            <WarningOutlined className="me-1.5" />
            {wrongSize ? fill(text.wrongSize, { width: loaded.width, height: loaded.height }) : text.wrongType}
          </p>
        )}
      </figure>
    </div>
  );
}
