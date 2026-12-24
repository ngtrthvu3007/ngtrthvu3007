import { adminLimits, contactRanges, settingRanges } from "@/constants/adminLimits";
import { isNoteTag } from "@/constants/noteTags";
import { patterns } from "@/constants/patterns";
import { adminMessages } from "./adminMessages";
import { type Kind, type Media, type Project, stackTools, type Story } from "./content";
import { fill } from "./messages";
import type { StoredNote } from "./notes";
import type { Settings } from "./settings";
import { maxSlugLength } from "./slug";

export class InputError extends Error {}

type Fields = Record<string, unknown>;
type Range = readonly [number, number];

const { errors, notes, projects, settings } = adminMessages;
const kinds: Kind[] = ["app", "package", "tool", "infrastructure", "experiment"];

const check: (valid: unknown, field: string) => asserts valid = (valid, field) => {
  if (!valid) throw new InputError(fill(errors.check, { field }));
};

const readFields = (value: unknown, field: string): Fields => {
  check(value && typeof value === "object" && !Array.isArray(value), field);
  return value as Fields;
};

const readText = (value: unknown, field: string, longest = adminLimits.line, required = true) => {
  const text = typeof value === "string" ? value.trim() : "";
  check((text || !required) && text.length <= longest, field);
  return text;
};

const readList = <Item>(value: unknown, field: string, read: (item: unknown) => Item, most = adminLimits.listItems) => {
  const items = value ?? [];
  check(Array.isArray(items) && items.length <= most, field);
  return items.map(read);
};

const readNumber = (value: unknown, field: string, [from, to]: Range) => {
  check(typeof value === "number" && Number.isInteger(value) && value >= from && value <= to, field);
  return value;
};

export const readSlug = (value: unknown) => {
  const slug = readText(value, notes.slug, maxSlugLength);
  check(patterns.slug.test(slug) && slug !== "new", notes.slug);
  return slug;
};

export type NoteFields = Pick<StoredNote, "title" | "summary" | "description" | "tags" | "related" | "body" | "status">;

export function readNoteFields(input: unknown): NoteFields {
  const fields = readFields(input, notes.title);
  const published = fields.status === "published";
  const tags = readList(fields.tags, notes.topics, (tag) => {
    const name = readText(tag, notes.topics);
    check(isNoteTag(name), notes.topics);
    return name;
  });
  check(tags.length || !published, notes.topics);

  return {
    title: readText(fields.title, notes.heading, adminLimits.title),
    summary: readText(fields.summary, notes.summary, adminLimits.summary, published),
    description: readText(fields.description, notes.description, adminLimits.summary, false),
    tags,
    related: readList(fields.related, notes.related, readSlug),
    body: readText(fields.body, notes.body, adminLimits.body, published),
    status: published ? "published" : "draft",
  };
}

const readStory = (value: unknown, field: string): Story => {
  const story = readFields(value, field);
  return {
    title: readText(story.title, field),
    paragraphs: readList(story.paragraphs, field, (paragraph) => readText(paragraph, field, adminLimits.paragraph)),
  };
};

const readLink = (value: unknown) => {
  const link = readFields(value, projects.links);
  const href = readText(link.href, projects.links);
  check(URL.canParse(href) && new URL(href).protocol === "https:", projects.links);
  const action = readText(link.action, projects.links, adminLimits.line, false);
  return { label: readText(link.label, projects.links), href, ...(action && { action }) };
};

export function readProjectFields(input: unknown, current: Project): Project {
  const fields = readFields(input, projects.title);
  const features = readFields(fields.features, projects.features);
  const images = new Map<string, Media>(
    current.features.items.flatMap(({ image }) => (image ? [[image.src, image] as const] : [])),
  );
  const kind = kinds.find((name) => name === fields.kind);
  check(kind, projects.kind);

  const tagline = readText(fields.tagline, projects.tagline);
  check(`${current.name}: ${tagline}`.length <= adminLimits.projectTitle, projects.tagline);
  const description = readText(fields.description, projects.description, adminLimits.descriptionTo);
  check(description.length >= adminLimits.descriptionFrom, projects.description);

  return {
    name: current.name,
    media: current.media,
    kind,
    stage: fields.stage === "building" || fields.stage === "soon" ? fields.stage : undefined,
    tagline,
    headline: readText(fields.headline, projects.headline),
    summary: readText(fields.summary, projects.summary),
    description,
    stack: readList(fields.stack, projects.stack, (tool) => {
      const name = readText(tool, projects.stack);
      check(stackTools.includes(name), projects.stack);
      return name;
    }),
    links: readList(fields.links, projects.links, readLink),
    install: readText(fields.install, projects.install, adminLimits.line, false) || undefined,
    intro: readStory(fields.intro, projects.intro),
    features: {
      title: readText(features.title, projects.features),
      items: readList(features.items, projects.features, (value) => {
        const item = readFields(value, projects.features);
        const picture = item.image ? readFields(item.image, projects.features) : null;
        return {
          title: readText(item.title, projects.features),
          text: readText(item.text, projects.features, adminLimits.paragraph),
          image: picture ? images.get(String(picture.src)) : undefined,
        };
      }),
    },
    outro: readStory(fields.outro, projects.outro),
  };
}

const readBlocked = (value: unknown, field: string) => [
  ...new Set(readList(value, field, (item) => readText(item, field, 100).toLowerCase(), adminLimits.blocked)),
];

export function readSettingsFields(input: unknown): Settings {
  const fields = readFields(input, settings.title);
  const contact = readFields(fields.contact, settings.contact);
  const limits = readFields(contact.limits, settings.contact);
  const readCount = (name: keyof typeof settingRanges) => readNumber(fields[name], settings[name], settingRanges[name]);
  const readLimit = (name: keyof typeof contactRanges) => readNumber(limits[name], settings[name], contactRanges[name]);

  return {
    announcementCount: readCount("announcementCount"),
    homeNoteCount: readCount("homeNoteCount"),
    notesPerPage: readCount("notesPerPage"),
    contact: {
      limits: {
        name: readLimit("name"),
        email: readLimit("email"),
        message: readLimit("message"),
        links: readLimit("links"),
        minimumMs: readLimit("minimumMs"),
      },
      mockNames: readBlocked(contact.mockNames, settings.mockNames),
      mockDomains: readBlocked(contact.mockDomains, settings.mockDomains),
    },
  };
}
