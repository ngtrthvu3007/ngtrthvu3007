import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { SitePage } from "@/components/SitePage";
import { SiteShell } from "@/components/SiteShell";
import { site } from "@/constants/site";
import { readNotes } from "@/lib/notes";
import { getSiteData } from "@/lib/siteStore";
import { notePath, pageLead, writingId } from "@/utils/page";
import { authorData, breadcrumbData, pageMetadata, pageSeo } from "@/utils/seo";

async function readWriting() {
  const data = await getSiteData();
  const notes = await readNotes();
  const page = data.pages.find(({ id }) => id === writingId) ?? notFound();

  return { data, notes, page };
}

export async function generateMetadata(): Promise<Metadata> {
  const { data, notes, page } = await readWriting();

  return pageMetadata(pageSeo(page, notes.length), data.seo);
}

export default async function WritingPage() {
  const { data, notes, page } = await readWriting();
  const { seo } = data;

  return (
    <SiteShell>
      <JsonLd
        data={{
          "@graph": [
            {
              "@type": "Blog",
              "@id": `${site.url}${site.writing}#blog`,
              name: `${page.name} · ${seo.site.name}`,
              description: pageLead(page, notes.length),
              url: site.url + site.writing,
              author: authorData(seo),
              blogPost: notes.map(({ slug, title, date }) => ({
                "@type": "BlogPosting",
                headline: title,
                url: site.url + notePath(slug),
                datePublished: date,
              })),
            },
            breadcrumbData(seo, [{ name: page.name, path: site.writing }]),
          ],
        }}
      />

      <SitePage page={page} data={data} />
    </SiteShell>
  );
}
