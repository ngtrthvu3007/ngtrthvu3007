"use client";
import { notFound } from "next/navigation";
import { adminMessages } from "@/constants/adminMessages";
import { adminPath } from "@/constants/adminPath";
import type { Field } from "@/types/item";
import type { Kind } from "@/types/layout";
import type { SeoValues } from "@/types/seo";
import type { Page } from "@/types/site";
import { homeId, pagePath } from "@/utils/page";
import { pageSeo, withSavedSeo } from "@/utils/seo";
import { fillText } from "@/utils/text";
import { AdminScreen } from "./AdminScreen";
import { AdminSection } from "./AdminSection";
import { useDraft } from "./DraftProvider";
import { Fields } from "./Fields";
import { LayoutPreview } from "./LayoutPreview";
import type { ServerContent } from "./RowsBlock";
import { RowsEditor } from "./RowsEditor";
import { SeoSection } from "./SeoSection";

const { common, pages: text } = adminMessages;

// The contact form is part of Layout, where every page gets it
const kinds: Kind[] = [
  "title",
  "article",
  "section",
  "text",
  "image",
  "links",
  "notes",
  "intro",
  "projects",
  "announcements",
  "writing",
  "allNotes",
  "builtWith",
  "logo",
];

export function PageEditor({ id, content }: { id: string; content: ServerContent }) {
  const { rows: layout, pages, seo, changePart } = useDraft();
  // A new page is only in this browser until Save, so the server page cannot look it up
  const page = pages.find((other) => other.id === id) ?? notFound();
  const path = pagePath(id);
  const seoPage = withSavedSeo(pageSeo(page, content.notes.length), seo);

  const nameField: Field = {
    name: "name",
    label: common.name,
    value: page.name,
    required: true,
    hint: fillText(text.linkHint, { path }),
  };

  const change = (update: (old: Page) => Partial<Page>) => {
    changePart("pages", (old) => old.map((other) => (other.id === id ? { ...other, ...update(other) } : other)));
  };

  const changeSeo = (values: Partial<SeoValues>) => {
    changePart("seo", (old) => {
      const saved = old.pages[path] ?? seoPage.values;

      return { ...old, pages: { ...old.pages, [path]: { ...saved, ...values } } };
    });
  };

  return (
    <AdminScreen
      title={page.name}
      lead={page.hidden ? text.hidden : undefined}
      parent={{ name: text.title, href: adminPath }}
      siteHref={page.hidden ? undefined : path}
      saves>
      {id !== homeId && (
        <AdminSection title={common.details}>
          <Fields fields={[nameField]} onChange={({ name }) => change(() => ({ name: String(name) }))} />
        </AdminSection>
      )}
      <AdminSection title={text.content}>
        <RowsEditor
          rows={page.rows}
          setRows={(update) => change(({ rows }) => ({ rows: update(rows) }))}
          kinds={kinds}
          content={content}
          preview={(rows, phone) => (
            <LayoutPreview rows={layout} page={{ ...page, rows }} content={content} phone={phone} />
          )}
        />
      </AdminSection>
      <SeoSection page={seoPage} onChange={changeSeo} />
    </AdminScreen>
  );
}
