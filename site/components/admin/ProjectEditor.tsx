"use client";
import { notFound } from "next/navigation";
import { useEffect, useState } from "react";
import { adminMessages } from "@/constants/adminMessages";
import { adminPath } from "@/constants/adminPath";
import type { Field, Item, ItemsUpdate, Values } from "@/types/item";
import type { Entry, Project } from "@/types/project";
import { projectPath } from "@/utils/page";
import { projectSeo } from "@/utils/seo";
import { AdminScreen } from "./AdminScreen";
import { AdminSection } from "./AdminSection";
import { useDraft } from "./DraftProvider";
import { Fields } from "./Fields";
import { ItemEditor } from "./ItemList";
import { RichText } from "./RichText";
import { titleField } from "./layoutFields";
import { SeoSection } from "./SeoSection";

const { common, list, projects: text } = adminMessages;

const linkFields: Field[] = [
  { ...titleField, label: list.label },
  { name: "href", label: text.address, required: true, link: true },
  { name: "action", label: text.action, hint: text.actionHint },
];

// The address goes on the line under the name
function linkToItem({ id, hidden, values }: Entry): Item {
  return {
    id,
    hidden,
    label: String(values.title ?? ""),
    detail: String(values.href ?? ""),
    fields: linkFields.map((field) => ({ ...field, value: values[field.name] ?? field.value })),
  };
}

function itemToLink({ id, hidden, fields = [] }: Item): Entry {
  const values: Values = {};

  for (const { name, value } of fields) {
    if (value !== undefined) values[name] = value;
  }

  return { id, hidden, values };
}

function changeLinks(links: Entry[], update: ItemsUpdate) {
  const items = update(links.map(linkToItem));

  return items.map(itemToLink);
}

export function ProjectEditor({ name }: { name: string }) {
  const { projects, changePart } = useDraft();
  // A new project is only in this browser until Save, so the server page cannot look it up
  const project = projects.find((item) => item.name === name) ?? notFound();
  // The editor runs in the browser only
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  const change = (update: (old: Project) => Partial<Project>) => {
    changePart("projects", (old) => old.map((item) => (item.name === name ? { ...item, ...update(item) } : item)));
  };

  return (
    <AdminScreen
      title={name}
      lead={project.hidden ? text.hidden : undefined}
      parent={{ name: text.title, href: `${adminPath}projects/` }}
      siteHref={project.hidden ? undefined : projectPath(name)}
      saves>
      <AdminSection title={common.details}>
        <Fields
          onChange={(values) => change(() => values)}
          fields={[
            { name: "headline", label: text.headline, value: project.headline, required: true },
            { name: "summary", label: text.summary, value: project.summary, required: true, hint: text.summaryHint },
            { name: "icon", label: list.icon, value: project.icon, from: "icons" },
            { name: "kind", label: text.kind, value: project.kind, from: "kinds" },
            { name: "stage", label: text.stage, value: project.stage, from: "stages", hint: text.stageHint },
            { name: "stack", label: text.stack, value: project.stack, from: "tools" },
          ]}
        />
      </AdminSection>
      <AdminSection title={text.links}>
        <ItemEditor
          newFields={linkFields}
          items={project.links.map(linkToItem)}
          onChange={(update) => change(({ links }) => ({ links: changeLinks(links, update) }))}
        />
      </AdminSection>
      <AdminSection title={text.body}>
        {ready && <RichText label={text.body} html={project.body} onChange={(body) => change(() => ({ body }))} />}
        <p className="mt-2 text-tiny text-muted-foreground">{text.bodyHint}</p>
      </AdminSection>
      <SeoSection
        page={projectSeo(project)}
        onChange={(values) => change(({ seo }) => ({ seo: { ...seo, ...values } }))}
      />
    </AdminScreen>
  );
}
