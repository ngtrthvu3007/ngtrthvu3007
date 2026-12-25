import { AdminScreen } from "@/components/admin/AdminScreen";
import { AdminSection } from "@/components/admin/AdminSection";
import { Fields } from "@/components/admin/Fields";
import { PickedList } from "@/components/admin/ItemList";
import { Switch } from "@/components/antd";
import { profileLinks, siteLinks } from "@/components/SiteFooter";
import { headerLinks } from "@/components/SiteHeader";
import { adminMessages } from "@/lib/adminMessages";
import { messages } from "@/lib/messages";

const { layout: text } = adminMessages;
const { contact, footer } = messages;

const ids = (links: { label: string }[]) => links.map(({ label }) => label);

export default function LayoutScreen() {
  return (
    <AdminScreen title={text.title} lead={text.lead} siteHref="/">
      <AdminSection title={text.header}>
        <PickedList from="links" ids={ids(headerLinks)} />
      </AdminSection>
      <AdminSection title={text.contact}>
        <label className="mb-4 flex items-center gap-2 text-sm">
          <Switch defaultChecked />
          {text.showForm}
        </label>
        <Fields
          fields={[
            { name: "contactTitle", label: text.contactTitle, value: contact.title },
            { name: "contactLead", label: text.contactLead, value: contact.lead },
            { name: "email", label: text.email, value: messages.profile.email, from: "links" },
          ]}
        />
      </AdminSection>
      <AdminSection title={text.siteLinks}>
        <PickedList from="links" ids={ids(siteLinks)} />
      </AdminSection>
      <AdminSection title={text.profileLinks}>
        <PickedList from="links" ids={ids(profileLinks)} />
      </AdminSection>
      <AdminSection title={text.footer}>
        <Fields
          fields={[
            { name: "madeBy", label: text.madeBy, value: footer.madeBy },
            { name: "copyright", label: text.copyright, value: footer.copyright },
          ]}
        />
      </AdminSection>
    </AdminScreen>
  );
}
