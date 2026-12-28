"use client";
import { adminMessages } from "@/constants/adminMessages";
import type { Item } from "@/types/item";
import type { Project } from "@/types/project";
import { newProject } from "@/utils/project";
import { useDraft } from "./DraftProvider";
import { ItemEditor } from "./ItemList";

const { common, projects: text } = adminMessages;

const asItem = ({ name, hidden, summary, icon }: Project): Item => ({
  id: name,
  label: name,
  detail: summary,
  icon,
  hidden,
  href: `/admin/projects/${name}/`,
});

export function ProjectList() {
  const { projects, setProjects } = useDraft();

  return (
    <ItemEditor
      addLabel={text.add}
      newFields={[
        {
          name: "title",
          label: common.name,
          required: true,
          address: true,
          taken: projects.map(({ name }) => name),
          hint: text.nameHint,
        },
      ]}
      removeAsk={text.removeAsk}
      items={projects.map(asItem)}
      onChange={(update) =>
        setProjects((old) =>
          update(old.map(asItem)).map(({ id, label, hidden }) => {
            const project = old.find(({ name }) => name === id);
            return project ? { ...project, hidden } : newProject(label);
          }),
        )
      }
    />
  );
}
