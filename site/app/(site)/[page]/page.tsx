import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { SitePage } from "@/components/SitePage";
import { SiteShell } from "@/components/SiteShell";
import { messages } from "@/constants/messages";
import { site } from "@/constants/site";
import { readNotes } from "@/lib/notes";
import { getSiteData } from "@/lib/siteStore";
import type { Page } from "@/types/site";
import { withoutHidden } from "@/utils/items";
import { isFixedPage, pagePath } from "@/utils/page";
import { breadcrumbData, pageMetadata, pageSeo, shownSeo, withSavedSeo } from "@/utils/seo";

type OwnPageProps = { params: Promise<{ page: string }> };

// Home and Writing have a file of their own
function findOwnPages(pages: Page[]) {
  return withoutHidden(pages).filter(({ id }) => !isFixedPage(id));
}

// A page published after the build is made on the first visit
export async function generateStaticParams() {
  const { pages } = await getSiteData();

  return findOwnPages(pages).map(({ id }) => ({ page: id }));
}

async function readPage({ params }: OwnPageProps) {
  const { page: id } = await params;
  const data = await getSiteData();
  const notes = await readNotes();
  const page = findOwnPages(data.pages).find((other) => other.id === id) ?? notFound();

  return { page, data, seo: pageSeo(page, notes.length) };
}

export async function generateMetadata(props: OwnPageProps): Promise<Metadata> {
  const { data, seo } = await readPage(props);

  return pageMetadata(seo, data.seo);
}

export default async function OwnPage(props: OwnPageProps) {
  const { page, data, seo } = await readPage(props);
  const path = pagePath(page.id);
  const { title, description } = shownSeo(withSavedSeo(seo, data.seo), data.seo.site);

  return (
    <SiteShell>
      <JsonLd
        data={{
          "@graph": [
            {
              "@type": "WebPage",
              name: title,
              description,
              url: site.url + path,
              isPartOf: { "@id": `${site.url}/#website` },
              inLanguage: messages.locale.lang,
            },
            breadcrumbData(data.seo, [{ name: page.name, path }]),
          ],
        }}
      />
      <SitePage page={page} data={data} />
    </SiteShell>
  );
}
