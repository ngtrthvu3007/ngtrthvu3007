import { messages } from "@/constants/messages";
import { limits, shortestDescription } from "@/constants/seo";
import { site } from "@/constants/site";

export const localAddress = "http://localhost:3000";

export const seo = {
  homeTitle: messages.meta.title,
  homeGraph: ["WebSite", "ProfilePage", "Person"],
  listTitleEnding: ` · ${site.name}`,
  projectTitleLength: limits.title,
  projectDescriptionLength: { least: shortestDescription, most: limits.description },
  files: ["/favicon.ico", "/img/apple-touch-icon.png", "/site.webmanifest"],
  missingPages: ["/writing/no-such-note.html", "/projects/no-such-project/", "/no-such-page/"],
};

export const admin = {
  screens: [
    "",
    "pages/home/",
    "pages/writing/",
    "projects/",
    "projects/tw-fuse/",
    "announcements/",
    "seasons/",
    "notes/",
    "notes/new/",
    "notes/the-bugs-between-requests/",
    "layout/",
    "colors/",
    "seo/",
    "stats/",
    "images/",
    "master/links/",
    "master/logo/",
    "master/certificates/",
    "master/icons/",
    "master/tools/",
    "master/files/",
    "master/catalogs/",
    "master/topics/",
    "master/stages/",
  ],
  parts: ["start", "notes", "releases", "stats"],
};

// What the rules of the admin must accept and refuse
export const samples = {
  links: {
    good: ["/#projects", "/writing/", "#contact", "https://a.b/c", "mailto:a@b.c", "tel:+84"],
    bad: ["projects", "//evil.example", "javascript:alert(1)", "https://a b"],
  },
  projectNames: { good: ["tw-fuse", "a1"], bad: ["Tw", "a b", "-a", "a--b", "../a", ""] },
  extensions: { good: [".svg", ".mp4"], bad: ["jpg", ".*", ".", ".jpg,.png"] },
  uploads: {
    good: ["/media/2026/a-1.webp", "/media/2026/a.b-1.jpg", "/media/2026/meme.gif"],
    bad: ["/media/2026/../../content/site/draft.json", "/media/2026/a.svg", "/img/og.jpg", "/media/tw-fuse/a.png"],
  },
  images: { "public/img/og.jpg": "jpg", "public/img/favicon-192.png": "png", "public/img/avatar.webp": "webp" },
  notImages: ["", "<svg onload=alert(1)>", "RIFF1234WAVE", "GIF12345"],
  notSites: [undefined, null, [], "text", {}],
};

export const textBlock = (id) => ({ id, kind: "text", values: {} });
export const sampleRows = [
  {
    id: "a",
    name: "A",
    widths: "1:1:1",
    columns: [[textBlock("1"), textBlock("2")], [textBlock("3")], [textBlock("4")]],
  },
  { id: "b", name: "B", widths: "1", columns: [[]] },
];

export const sampleSite = {
  master: { logo: [{ id: "logo", label: "me" }] },
  rows: [{ id: "page", name: "Page", widths: "1", columns: [[{ id: "content", kind: "content", values: {} }]] }],
  pages: [
    { id: "home", name: "Home", rows: [] },
    { id: "writing", name: "Writing", rows: [] },
  ],
  projects: [],
  announcements: [],
  writing: {},
  colors: {},
  seo: { site: { name: "a", icon: "b", image: "c", imageAlt: "d", person: "e", feedTitle: "f" }, pages: {} },
};
export const sampleReleases = [
  { project: "a", version: "v2", date: "2026-12-20T10:00:00Z", prerelease: false },
  { project: "a", version: "v1", date: "2026-12-10T10:00:00Z", prerelease: false },
];
export const sampleProject = { name: "a", headline: "b", summary: "c", stack: [], links: [], body: "", seo: {} };
