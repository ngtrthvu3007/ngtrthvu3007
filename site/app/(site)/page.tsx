import type { Metadata } from "next";
import { HomeSections } from "@/components/HomeSections";
import { JsonLd } from "@/components/JsonLd";
import { messages } from "@/constants/messages";
import { homeSeo } from "@/constants/seo";
import { site } from "@/constants/site";
import { readNotes } from "@/lib/notes";
import { getReleases } from "@/lib/releases";
import { getSiteData } from "@/lib/siteStore";
import type { SiteData } from "@/types/site";
import { shown } from "@/utils/items";
import { author } from "@/utils/jsonLd";
import { pageMetadata } from "@/utils/metadata";
import { shownSeo, withSaved } from "@/utils/seo";
import { partsOf } from "@/utils/text";

const { locale } = messages;

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getSiteData();
  return pageMetadata(homeSeo, seo);
}

const jsonLd = ({ master, seo }: SiteData) => ({
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${site.url}/#website`,
      name: seo.site.name,
      url: `${site.url}/`,
      inLanguage: locale.lang,
      publisher: { "@id": `${site.url}/#person` },
    },
    {
      "@type": "ProfilePage",
      "@id": `${site.url}/#page`,
      name: shownSeo(withSaved(homeSeo, seo), seo.site).title,
      url: `${site.url}/`,
      isPartOf: { "@id": `${site.url}/#website` },
      mainEntity: { "@id": `${site.url}/#person` },
    },
    {
      ...author(seo),
      alternateName: partsOf(seo.site.otherNames, ","),
      jobTitle: seo.site.jobTitle,
      image: site.url + seo.site.portrait,
      sameAs: master.links.items.filter(({ id }) => seo.site.profiles.includes(id)).map(({ detail }) => detail),
    },
  ],
});

export default async function Home() {
  const data = await getSiteData();
  const { home, master } = data;
  const projects = shown(data.projects);
  const count = Number(home.find(({ id }) => id === "announcements")?.values.count) || 0;
  const releases = await getReleases(projects, count);

  return (
    <>
      <JsonLd data={jsonLd(data)} />
      <HomeSections home={home} master={master} projects={projects} releases={releases} notes={await readNotes()} />
    </>
  );
}
