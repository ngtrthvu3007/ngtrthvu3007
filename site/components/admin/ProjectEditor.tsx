"use client";
import { notFound } from "next/navigation";
import { useEffect, useState } from "react";
import { adminMessages } from "@/constants/adminMessages";
import type { Field } from "@/types/item";
import type { Entry, Project } from "@/types/project";
import { projectPath } from "@/utils/paths";
import { projectSeo } from "@/utils/seo";
import { AdminScreen } from "./AdminScreen";
import { AdminSection } from "./AdminSection";
import { useDraft } from "./DraftProvider";
import { Fields } from "./Fields";
import { ItemEditor } from "./ItemList";
import { RichText } from "./RichText";
import { asEntry, titleField, withValues } from "./sectionFields";
import { SeoSection } from "./SeoSection";

const { common, list, projects: text } = adminMessages;

const linkFields: Field[] = [
  { ...titleField, label: list.label },
  { name: "href", label: text.address, required: true, link: true },
  { name: "action", label: text.action, hint: text.actionHint },
];
const asLink = (entry: Entry) => ({ ...withValues(entry, linkFields), detail: String(entry.values.href ?? "") });

export function ProjectEditor({ name }: { name: string }) {
  const { projects, setProjects } = useDraft();
  // A new project is only in this browser until Save, so the server page cannot look it up
  const project = projects.find((item) => item.name === name) ?? notFound();
  // The editor runs in the browser only
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  const change = (update: (old: Project) => Partial<Project>) =>
    setProjects((old) => old.map((item) => (item.name === name ? { ...item, ...update(item) } : item)));

  return (
    <AdminScreen
      title={name}
      lead={project.hidden ? text.hidden : undefined}
      parent={{ name: text.title, href: "/admin/projects/" }}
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
          items={project.links.map(asLink)}
          onChange={(update) => change(({ links }) => ({ links: update(links.map(asLink)).map(asEntry) }))}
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
