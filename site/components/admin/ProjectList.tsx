"use client";
import { adminMessages } from "@/constants/adminMessages";
import { adminPath } from "@/constants/adminPath";
import { site } from "@/constants/site";
import type { Field, Item, ItemsUpdate } from "@/types/item";
import type { Project } from "@/types/project";
import { newProject } from "@/utils/project";
import { AdminScreen } from "./AdminScreen";
import { useDraft } from "./DraftProvider";
import { ItemEditor } from "./ItemList";

const { common, projects: text } = adminMessages;

function projectToItem({ name, hidden, summary, icon }: Project): Item {
  return {
    id: name,
    label: name,
    detail: summary,
    icon,
    hidden,
    href: `${adminPath}projects/${name}/`,
  };
}

function itemToProject(item: Item, projects: Project[]): Project {
  const project = projects.find(({ name }) => name === item.id);

  return project ? { ...project, hidden: item.hidden } : newProject(item.label);
}

function changeProjects(projects: Project[], update: ItemsUpdate) {
  const items = update(projects.map(projectToItem));

  return items.map((item) => itemToProject(item, projects));
}

export function ProjectList() {
  const { projects, changePart } = useDraft();

  const nameField: Field = {
    name: "title",
    label: common.name,
    required: true,
    address: true,
    taken: projects.map(({ name }) => name),
    hint: text.nameHint,
  };

  return (
    <AdminScreen title={text.title} lead={text.lead} siteHref={site.projects} saves>
      <ItemEditor
        addLabel={text.add}
        newFields={[nameField]}
        removeAsk={text.removeAsk}
        items={projects.map(projectToItem)}
        onChange={(update) => changePart("projects", (old) => changeProjects(old, update))}
      />
    </AdminScreen>
  );
}
