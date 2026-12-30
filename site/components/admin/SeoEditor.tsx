"use client";
import { adminMessages } from "@/constants/adminMessages";
import { site as siteDetails } from "@/constants/site";
import type { Values } from "@/types/item";
import { liveNotes } from "@/utils/note";
import { AdminScreen } from "./AdminScreen";
import { AdminSection } from "./AdminSection";
import { useDraft } from "./DraftProvider";
import { Fields } from "./Fields";
import { useNotes } from "./NotesProvider";
import { SeoPages } from "./SeoPages";

const { seo: text } = adminMessages;

const files = ["/sitemap.xml", "/robots.txt", siteDetails.feed, "/site.webmanifest"];

// The pages fall back to the values of the whole site, so a change there shows on every page at once
export function SeoEditor({ live }: { live: boolean }) {
  const { notes } = useNotes();
  const { seo, changePart } = useDraft();
  const { site } = seo;

  const change = (values: Values) => {
    changePart("seo", (old) => ({ ...old, site: { ...old.site, ...values } }));
  };

  return (
    <AdminScreen title={text.screen} lead={text.lead} saves>
      <AdminSection title={text.site}>
        <Fields
          fields={[
            {
              name: "live",
              label: text.live,
              value: site.live,
              toggle: true,
              hint: live ? text.liveHint : text.notLive,
            },
            { name: "name", label: text.siteName, value: site.name, required: true },
            { name: "icon", label: text.icon, value: site.icon, from: "images", required: true },
            {
              name: "image",
              label: text.siteImage,
              value: site.image,
              from: "images",
              hint: text.imageHint,
              required: true,
            },
            { name: "imageAlt", label: text.imageAlt, value: site.imageAlt, required: true },
          ]}
          onChange={change}
        />
      </AdminSection>
      <AdminSection title={text.allPages}>
        <SeoPages notes={liveNotes(notes)} />
      </AdminSection>
      <AdminSection title={text.person}>
        <Fields
          fields={[
            { name: "person", label: text.personName, value: site.person, hint: text.personHint, required: true },
            { name: "otherNames", label: text.otherNames, value: site.otherNames },
            { name: "jobTitle", label: text.jobTitle, value: site.jobTitle },
            { name: "portrait", label: text.portrait, value: site.portrait, from: "images" },
            { name: "profiles", label: text.profiles, value: site.profiles, from: "links" },
          ]}
          onChange={change}
        />
      </AdminSection>
      <AdminSection title={text.files}>
        <Fields
          fields={[
            { name: "closed", label: text.closed, value: site.closed, hint: text.closedHint },
            { name: "feedTitle", label: text.feedTitle, value: site.feedTitle, required: true },
          ]}
          onChange={change}
        />
        <p className="mt-6 mb-2 text-tiny text-muted-foreground">{text.openFiles}</p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 font-mono text-sm">
          {files.map((file) => (
            <li key={file}>
              <a href={file} target="_blank" rel="noopener" className="hairline hover:text-foreground">
                {file}
              </a>
            </li>
          ))}
        </ul>
      </AdminSection>
    </AdminScreen>
  );
}
