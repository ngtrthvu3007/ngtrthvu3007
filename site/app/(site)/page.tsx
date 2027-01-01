import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HomeLoader } from "@/components/HomeLoader";
import { JsonLd } from "@/components/JsonLd";
import { SitePage } from "@/components/SitePage";
import { SiteShell } from "@/components/SiteShell";
import { messages } from "@/constants/messages";
import { homeSeo } from "@/constants/seo";
import { site } from "@/constants/site";
import { getSiteData } from "@/lib/siteStore";
import type { SiteData } from "@/types/site";
import { homeId } from "@/utils/page";
import { authorData, pageMetadata, shownSeo, withSavedSeo } from "@/utils/seo";
import { splitText } from "@/utils/text";

const { locale } = messages;

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getSiteData();

  return pageMetadata(homeSeo, seo);
}

function describeSite({ master, seo }: SiteData) {
  const home = shownSeo(withSavedSeo(homeSeo, seo), seo.site);
  const profiles = master.links.items.filter(({ id }) => seo.site.profiles.includes(id));

  const website = {
    "@type": "WebSite",
    "@id": `${site.url}/#website`,
    name: seo.site.name,
    url: `${site.url}/`,
    inLanguage: locale.lang,
    publisher: { "@id": `${site.url}/#person` },
  };

  const profilePage = {
    "@type": "ProfilePage",
    "@id": `${site.url}/#page`,
    name: home.title,
    url: `${site.url}/`,
    isPartOf: { "@id": `${site.url}/#website` },
    mainEntity: { "@id": `${site.url}/#person` },
  };

  const person = {
    ...authorData(seo),
    alternateName: splitText(seo.site.otherNames, ","),
    jobTitle: seo.site.jobTitle,
    image: site.url + seo.site.portrait,
    sameAs: profiles.map(({ detail }) => detail),
  };

  return { "@graph": [website, profilePage, person] };
}

export default async function Home() {
  const data = await getSiteData();
  const page = data.pages.find(({ id }) => id === homeId) ?? notFound();

  return (
    <>
      <HomeLoader hasCharacter={data.season !== "off"} />
      <SiteShell>
        <JsonLd data={describeSite(data)} />
        <SitePage page={page} data={data} />
      </SiteShell>
    </>
  );
}
