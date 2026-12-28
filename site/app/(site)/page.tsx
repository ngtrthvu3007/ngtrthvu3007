import type { Metadata } from "next";
import { HomeSections } from "@/components/HomeSections";
import { JsonLd } from "@/components/JsonLd";
import { site } from "@/constants/site";
import { projects } from "@/lib/content";
import { messages } from "@/lib/messages";
import { pageMetadata } from "@/lib/metadata";
import { readNotes } from "@/lib/notes";
import { getReleases } from "@/lib/releases";
import { homeSeo, shownSeo, withSaved } from "@/lib/seo";
import { author } from "@/lib/site";
import type { SiteData } from "@/lib/siteData";
import { getSiteData } from "@/lib/siteStore";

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
      alternateName: seo.site.otherNames.split(",").flatMap((name) => name.trim() || []),
      jobTitle: seo.site.jobTitle,
      image: site.url + seo.site.portrait,
      sameAs: master.links.items.filter(({ id }) => seo.site.profiles.includes(id)).map(({ detail }) => detail),
    },
  ],
});

export default async function Home() {
  const data = await getSiteData();
  const { home, master } = data;
  const count = Number(home.find(({ id }) => id === "announcements")?.values.count) || 0;
  const releases = await getReleases(count);

  return (
    <>
      <JsonLd data={jsonLd(data)} />
      <HomeSections home={home} master={master} projects={projects} releases={releases} notes={await readNotes()} />
    </>
  );
}
