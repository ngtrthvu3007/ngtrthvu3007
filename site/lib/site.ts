import { site } from "@/constants/site";

export const projectPath = (name: string) => `/projects/${name}/`;

export const notePath = (slug: string) => `${site.writing}${slug}.html`;

export const breadcrumb = (pages: { name: string; path: string }[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [{ name: site.name, path: "/" }, ...pages].map(({ name, path }, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name,
    item: site.url + path,
  })),
});
