import { AdminScreen } from "@/components/admin/AdminScreen";
import { AdminSection } from "@/components/admin/AdminSection";
import { Fields } from "@/components/admin/Fields";
import { SeoPages } from "@/components/admin/SeoPages";
import { live, site } from "@/constants/site";
import { adminMessages } from "@/lib/adminMessages";
import { messages } from "@/lib/messages";
import { readNotes } from "@/lib/notes";
import { seoPages, siteImage } from "@/lib/seo";

const { seo: text } = adminMessages;
const { locale, meta, nav, writing } = messages;

const files = ["/sitemap.xml", "/robots.txt", site.feed, "/site.webmanifest"];

export default async function SeoScreen() {
  return (
    <AdminScreen title={text.screen} lead={text.lead}>
      <AdminSection title={text.site}>
        <Fields
          fields={[
            { name: "live", label: text.live, value: live, toggle: true, hint: text.liveHint },
            { name: "siteName", label: text.siteName, value: site.name },
            { name: "language", label: text.language, value: locale.openGraph },
            { name: "icon", label: text.icon, value: "/favicon.ico", link: true },
            { name: "image", label: text.siteImage, value: siteImage, from: "images", hint: text.imageHint },
            { name: "imageAlt", label: text.imageAlt, value: meta.imageAlt },
          ]}
        />
      </AdminSection>
      <AdminSection title={text.allPages}>
        <SeoPages pages={seoPages(await readNotes())} />
      </AdminSection>
      <AdminSection title={text.person}>
        <Fields
          fields={[
            { name: "name", label: text.personName, value: site.author, hint: text.personHint },
            { name: "otherNames", label: text.otherNames, value: "Vũ, Vincent, ngtrthvu" },
            { name: "jobTitle", label: text.jobTitle, value: meta.jobTitle },
            { name: "portrait", label: text.portrait, value: "/img/avatar.webp", from: "images" },
            { name: "profiles", label: text.profiles, value: [nav.github, nav.linkedin], from: "links" },
          ]}
        />
      </AdminSection>
      <AdminSection title={text.files}>
        <Fields
          fields={[
            { name: "closed", label: text.closed, value: "/admin/", hint: text.closedHint },
            { name: "feedTitle", label: text.feedTitle, value: writing.feedTitle },
          ]}
        />
        <p className="mt-6 mb-2 text-tiny text-muted-foreground">{text.openFiles}</p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 font-mono text-sm">
          {files.map((file) => (
            <li key={file}>
              <a href={file} target="_blank" className="hairline hover:text-foreground">
                {file}
              </a>
            </li>
          ))}
        </ul>
      </AdminSection>
    </AdminScreen>
  );
}
