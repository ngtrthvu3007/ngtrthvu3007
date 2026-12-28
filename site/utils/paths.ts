import { site } from "@/constants/site";

export const projectPath = (name: string) => `/projects/${name}/`;

export const notePath = (slug: string) => `${site.writing}${slug}.html`;
