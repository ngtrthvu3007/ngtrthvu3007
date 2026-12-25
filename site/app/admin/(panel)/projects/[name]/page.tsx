import { notFound } from "next/navigation";
import { AdminScreen } from "@/components/admin/AdminScreen";
import { AdminSection } from "@/components/admin/AdminSection";
import { Fields } from "@/components/admin/Fields";
import { ItemList } from "@/components/admin/ItemList";
import { newSection, sectionTools, textField, titleField, toolsField } from "@/components/admin/sectionFields";
import { adminMessages } from "@/lib/adminMessages";
import { projects, type Story, toolsDisplay } from "@/lib/content";
import { projectPath } from "@/lib/site";

const { common, list, projects: text } = adminMessages;

const storyFields = (story?: Story) => [
  titleField(story?.title),
  textField(story?.paragraphs.join("\n\n")),
  ...sectionTools([], toolsDisplay.outro),
];

export default async function ProjectScreen({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const isNew = name === "new";
  const project = projects.find((item) => item.name === name);
  if (!project && !isNew) notFound();

  const sections = [
    { label: text.media, fields: sectionTools() },
    { label: text.intro, fields: storyFields(project?.intro) },
    { label: text.features, fields: [titleField(project?.features.title), ...sectionTools()] },
    { label: text.outro, fields: storyFields(project?.outro) },
    { label: text.releases, fields: [titleField(text.releases), ...sectionTools()] },
    { label: text.others, fields: [titleField(text.others), ...sectionTools()] },
  ];

  return (
    <AdminScreen
      title={project?.name ?? text.add}
      parent={{ name: text.title, href: "/admin/projects/" }}
      siteHref={project && projectPath(project.name)}>
      <AdminSection title={text.parts}>
        <ItemList
          addLabel={list.addSection}
          newFields={newSection}
          items={sections.map((section) => ({ ...section, id: section.label, fixed: true }))}
        />
      </AdminSection>
      <AdminSection title={common.details}>
        <Fields
          fields={[
            { name: "name", label: common.name, value: project?.name },
            { name: "icon", label: list.icon, value: project?.name, from: "icons" },
            { name: "kind", label: text.kind, value: project?.kind, from: "kinds" },
            { name: "stage", label: text.stage, value: project && (project.stage ?? "released"), from: "stages" },
            { name: "headline", label: text.headline, value: project?.headline },
            { name: "summary", label: text.summary, value: project?.summary },
            { name: "description", label: text.description, value: project?.description },
            { name: "install", label: text.install, value: project?.install },
            { ...toolsField(project?.stack), label: text.stack },
          ]}
        />
      </AdminSection>
      <AdminSection title={text.links}>
        <ItemList
          detail={{ label: text.address, required: true, link: true }}
          items={(project?.links ?? []).map(({ label, href }) => ({ id: label, label, detail: href }))}
        />
      </AdminSection>
      <AdminSection title={text.featureItems}>
        <ItemList
          detail={{ label: text.featureText }}
          items={(project?.features.items ?? []).map((item) => ({
            id: item.title,
            label: item.title,
            detail: item.text,
          }))}
        />
      </AdminSection>
    </AdminScreen>
  );
}
