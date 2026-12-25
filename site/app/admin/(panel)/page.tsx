import { AdminScreen } from "@/components/admin/AdminScreen";
import { AdminSection } from "@/components/admin/AdminSection";
import { ItemList } from "@/components/admin/ItemList";
import { newSection, sectionTools, titleField } from "@/components/admin/sectionFields";
import { adminMessages } from "@/lib/adminMessages";
import { stack, toolsDisplay } from "@/lib/content";
import { messages } from "@/lib/messages";
import { getSettings } from "@/lib/settings";

const { home: text, list } = adminMessages;
const { announcements, intro, projects, writing } = messages;

export default async function HomeScreen() {
  const { announcementCount, homeNoteCount } = await getSettings();

  const sections = [
    {
      label: text.intro,
      fields: [
        { name: "greeting", label: text.greeting, value: intro.greeting },
        { name: "say", label: text.say, value: intro.say },
        { name: "about", label: text.about, value: intro.work },
        ...sectionTools(stack, toolsDisplay.intro),
      ],
    },
    {
      label: projects.title,
      fields: [titleField(projects.title), ...sectionTools([], toolsDisplay.projects, text.projectToolsDisplay)],
    },
    {
      label: announcements.title,
      fields: [
        titleField(announcements.title),
        { name: "count", label: text.announcementCount, value: String(announcementCount) },
        ...sectionTools(),
      ],
    },
    {
      label: writing.title,
      fields: [
        titleField(writing.title),
        { name: "count", label: text.noteCount, value: String(homeNoteCount) },
        ...sectionTools(),
      ],
    },
  ];

  return (
    <AdminScreen title={text.title} lead={text.lead} siteHref="/">
      <AdminSection title={text.sections}>
        <ItemList
          addLabel={list.addSection}
          newFields={newSection}
          items={sections.map((section) => ({ ...section, id: section.label, fixed: true }))}
        />
      </AdminSection>
    </AdminScreen>
  );
}
