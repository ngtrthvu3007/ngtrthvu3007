"use client";
import { adminMessages } from "@/constants/adminMessages";
import { adminPath } from "@/constants/adminPath";
import type { Field, Item, ItemsUpdate } from "@/types/item";
import type { Page, SiteData } from "@/types/site";
import { isFixedPage, newPage, pagePath, takenIds } from "@/utils/page";
import { AdminScreen } from "./AdminScreen";
import { useDraft } from "./DraftProvider";
import { ItemEditor } from "./ItemList";

const { common, pages: text } = adminMessages;

function pageToItem({ id, name, hidden }: Page): Item {
  return {
    id,
    label: name,
    detail: pagePath(id),
    hidden,
    href: `${adminPath}pages/${id}/`,
    fixed: isFixedPage(id),
  };
}

function itemToPage(item: Item, pages: Page[]): Page {
  const page = pages.find(({ id }) => id === item.id);
  if (page) return { ...page, hidden: item.hidden };

  const address = item.fields?.find(({ name }) => name === "address")?.value;

  return newPage(String(address), item.label);
}

function changePages(pages: Page[], update: ItemsUpdate) {
  const items = update(pages.map(pageToItem));

  return items.map((item) => itemToPage(item, pages));
}

function withoutPages(seo: SiteData["seo"], paths: string[]): SiteData["seo"] {
  const kept = Object.entries(seo.pages).filter(([path]) => !paths.includes(path));

  return { ...seo, pages: Object.fromEntries(kept) };
}

export function PageList() {
  const { pages, changePart } = useDraft();

  const newFields: Field[] = [
    { name: "title", label: common.name, required: true },
    {
      name: "address",
      label: text.address,
      required: true,
      address: true,
      taken: takenIds.concat(pages.map(({ id }) => id)),
      hint: text.addressHint,
    },
  ];

  const change = (update: ItemsUpdate) => {
    changePart("pages", (old) => changePages(old, update));

    // A new page with the address of a deleted one must not get its SEO
    const keptIds = update(pages.map(pageToItem)).map(({ id }) => id);
    const removedPages = pages.filter(({ id }) => !keptIds.includes(id));
    const removedPaths = removedPages.map(({ id }) => pagePath(id));

    if (removedPaths.length > 0) {
      changePart("seo", (old) => withoutPages(old, removedPaths));
    }
  };

  return (
    <AdminScreen title={text.title} lead={text.lead} siteHref="/" saves>
      <ItemEditor
        addLabel={text.add}
        newFields={newFields}
        removeAsk={text.removeAsk}
        items={pages.map(pageToItem)}
        onChange={change}
      />
    </AdminScreen>
  );
}
