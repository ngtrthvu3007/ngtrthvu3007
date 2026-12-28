import { siteSeo } from "@/constants/seo";
import { siteData } from "@/constants/siteData";
import type { SavedSite, SiteData } from "@/types/site";
import { changesOf, withChanges } from "./colors";
import { mapValues } from "./object";

// The images are the files of the site, read again each time
export const pack = ({ master: { images: _images, ...master }, colors, ...pages }: SiteData): SavedSite => ({
  ...pages,
  master: mapValues(master, ({ items }) => items),
  colors: mapValues(colors, changesOf),
});
// A part that is newer than the saved file starts with its first state
export const unpack = ({ master, colors, seo, ...pages }: SavedSite): SiteData => ({
  ...siteData,
  ...pages,
  master: mapValues(siteData.master, (type, key) => ({ ...type, items: master[key] ?? type.items })),
  colors: mapValues(siteData.colors, (_, key) => withChanges(colors[key])),
  seo: { site: { ...siteSeo, ...seo.site }, pages: seo.pages },
});
