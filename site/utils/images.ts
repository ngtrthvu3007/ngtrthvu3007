import { adminMessages } from "@/constants/adminMessages";
import { portraitImage, siteIcons } from "@/constants/images";
import { patterns } from "@/constants/patterns";
import type { ImagePlace, ImageType } from "@/types/image";
import type { Note } from "@/types/note";
import type { SeoPage } from "@/types/seo";
import type { SiteData } from "@/types/site";
import { notePath, pagePath, projectPath } from "./page";
import { noteSeo, pageSeo, projectSeo, shownSeo, withSavedSeo } from "./seo";

const { images: text } = adminMessages;

// The bytes that every file of a type starts with. The four between RIFF and WEBP are the size of the file.
const signatures: { type: ImageType; start: RegExp }[] = [
  { type: "jpg", start: /^\xff\xd8\xff/ },
  // biome-ignore lint/suspicious/noControlCharactersInRegex: every PNG has it
  { type: "png", start: /^\x89PNG\r\n\x1a\n/ },
  { type: "webp", start: /^RIFF.{4}WEBP/s },
  { type: "gif", start: /^GIF8[79]a/ },
];

const longestSignature = 12;

// Read from the file itself: a name or a browser can say anything
export function imageTypeOf(bytes: Uint8Array) {
  const firstBytes = bytes.subarray(0, longestSignature);
  // latin1 turns each byte into one character
  const text = Buffer.from(firstBytes).toString("latin1");
  const signature = signatures.find(({ start }) => start.test(text));

  return signature?.type;
}

// Blocks, rich text and plain addresses all become one text to search in
function imagesIn(content: unknown[]): string[] {
  const searched = JSON.stringify(content);

  return searched.match(patterns.imagePath) ?? [];
}

// Everything on the site that can show an image, with its link when visitors can open it
export function imagePlaces(
  notes: Note[],
  { master, rows, pages, projects, seo }: Omit<SiteData, "colors">,
): ImagePlace[] {
  const { site } = seo;

  const shareImage = (page: SeoPage) => {
    const shown = shownSeo(withSavedSeo(page, seo), site);

    return shown.image;
  };

  const everywhere: ImagePlace[] = [
    {
      name: text.everyPage,
      images: imagesIn([site.image]),
    },
    {
      name: text.portrait,
      href: "/",
      images: imagesIn([site.portrait, portraitImage]),
    },
    {
      name: text.siteIcon,
      images: imagesIn([site.icon, siteIcons]),
    },
    {
      name: text.layout,
      images: imagesIn(rows),
    },
  ];

  const ofCertificates = master.certificates.items.map(({ label, picture }) => ({
    name: label,
    href: "/",
    images: imagesIn([picture]),
  }));

  const ofPages = pages.map((page) => ({
    name: page.name,
    href: page.hidden ? undefined : pagePath(page.id),
    images: imagesIn([page.rows, shareImage(pageSeo(page, notes.length))]),
  }));

  const ofProjects = projects.map((project) => ({
    name: project.name,
    href: project.hidden ? undefined : projectPath(project.name),
    images: imagesIn([project.body, shareImage(projectSeo(project))]),
  }));

  const ofNotes = notes.map((note) => ({
    name: note.title,
    href: notePath(note.slug),
    images: imagesIn([note.body, shareImage(noteSeo(note))]),
  }));

  return [everywhere, ofCertificates, ofPages, ofProjects, ofNotes].flat();
}
