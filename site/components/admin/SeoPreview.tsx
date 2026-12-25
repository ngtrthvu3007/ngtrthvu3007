"use client";
import { site } from "@/constants/site";
import { adminMessages } from "@/lib/adminMessages";
import { type SeoPage, shownSeo } from "@/lib/seo";
import { useMasterData } from "./MasterDataProvider";

const { seo: text } = adminMessages;

export function SeoPreview({ page }: { page: SeoPage }) {
  const { title, description, shareTitle, shareText, image, imageAlt } = shownSeo(page);
  const file = useMasterData().master.images.items.find(({ id }) => id === image)?.file;

  return (
    <div className="flex flex-col gap-4 text-sm/[1.5]">
      <figure>
        <figcaption className="mb-2 text-tiny text-muted-foreground">{text.inSearch}</figcaption>
        <div className="rounded-md border border-border bg-background p-4">
          {page.values.visible ? (
            <>
              <div className="flex items-center gap-2 text-tiny/[1.4]">
                <img src="/favicon.ico" alt="" width="20" height="20" className="size-5" />
                <div className="min-w-0">
                  <p>{site.name}</p>
                  <p className="truncate text-muted-foreground">{site.url + page.path}</p>
                </div>
              </div>
              <p className="mt-2 truncate text-base text-primary">{title}</p>
              <p className="line-clamp-2 text-muted-foreground">{description}</p>
            </>
          ) : (
            <p className="text-muted-foreground">{text.hidden}</p>
          )}
        </div>
      </figure>
      <figure>
        <figcaption className="mb-2 text-tiny text-muted-foreground">{text.whenShared}</figcaption>
        <div className="overflow-hidden rounded-md border border-border bg-background">
          <img src={file} alt={imageAlt} width="1200" height="630" className="aspect-1200/630 w-full object-cover" />
          <div className="p-4">
            <p className="text-tiny text-muted-foreground">{site.name}</p>
            <p className="truncate font-medium">{shareTitle}</p>
            <p className="line-clamp-2 text-muted-foreground">{shareText}</p>
          </div>
        </div>
      </figure>
    </div>
  );
}
