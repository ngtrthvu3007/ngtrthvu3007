import { AdminScreen } from "@/components/admin/AdminScreen";
import { ItemList } from "@/components/admin/ItemList";
import { adminMessages } from "@/lib/adminMessages";
import { projects } from "@/lib/content";

const { projects: text } = adminMessages;

export default function ProjectsScreen() {
  return (
    <AdminScreen
      title={text.title}
      lead={text.lead}
      siteHref="/#projects"
      add={{ label: text.add, href: "/admin/projects/new/" }}>
      <ItemList
        canAdd={false}
        items={projects.map(({ name, summary }) => ({
          id: name,
          label: name,
          detail: summary,
          icon: name,
          href: `/admin/projects/${name}/`,
        }))}
      />
    </AdminScreen>
  );
}
