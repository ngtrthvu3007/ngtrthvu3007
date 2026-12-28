import { site } from "@/constants/site";
import type { SeoData } from "@/types/seo";

export const author = ({ site: { person } }: SeoData) => ({
  "@type": "Person",
  "@id": `${site.url}/#person`,
  name: person,
  url: `${site.url}/`,
});

export const breadcrumb = (seo: SeoData, pages: { name: string; path: string }[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [{ name: seo.site.name, path: "/" }, ...pages].map(({ name, path }, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name,
    item: site.url + path,
  })),
});
