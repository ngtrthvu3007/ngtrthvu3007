import { siteSeo } from "@/constants/seo";
import { siteData } from "@/constants/siteData";
import type { OldSite, SavedSite, SiteData } from "@/types/site";
import { applyColorChanges, findColorChanges } from "./colors";
import { mapValues } from "./object";
import { makeHomePage } from "./page";

export function toSavedSite(site: SiteData): SavedSite {
  const master: SavedSite["master"] = mapValues(site.master, ({ items }) => items);

  // The images are the files of the site, read again each time
  delete master.images;

  return { ...site, master, colors: mapValues(site.colors, findColorChanges) };
}

function findPages(saved: SavedSite | OldSite) {
  if ("pages" in saved) return saved.pages;

  const otherPages = siteData.pages.slice(1);

  return [makeHomePage(saved.home)].concat(otherPages);
}

// A part that is newer than the saved file starts with its first state
export function fromSavedSite(saved: SavedSite | OldSite): SiteData {
  const master = mapValues(siteData.master, (type, key) => ({
    ...type,
    items: saved.master[key] ?? type.items,
  }));

  const colors = mapValues(siteData.colors, (_, key) => applyColorChanges(saved.colors[key]));

  const seo = {
    site: { ...siteSeo, ...saved.seo.site },
    pages: saved.seo.pages,
  };

  return {
    master,
    rows: saved.rows ?? siteData.rows,
    pages: findPages(saved),
    projects: saved.projects ?? siteData.projects,
    announcements: saved.announcements ?? siteData.announcements,
    writing: saved.writing ?? siteData.writing,
    seo,
    colors,
  };
}
