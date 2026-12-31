import type { ReactNode } from "react";
import { messages } from "@/constants/messages";
import { readNotes } from "@/lib/notes";
import { getSiteData } from "@/lib/siteStore";
import type { Item } from "@/types/item";
import type { Row } from "@/types/layout";
import { paletteCss } from "@/utils/colors";
import { ScrollEffects } from "./ScrollEffects";
import { SeasonPicker } from "./SeasonPicker";
import { SiteRows } from "./SiteRows";
import { VisitCounter } from "./VisitCounter";

// The public site is always light. Choosing a mode in an admin tab reaches the other open tabs through this event,
// so it is stopped here. It has to be an inline script: it must listen before the theme library does.
const lightOnly = `addEventListener("storage",e=>{if(e.key==="tw-fuse-mode")e.stopImmediatePropagation()})`;

function removeContact(row: Row): Row {
  const columns = row.columns.map((blocks) => blocks.filter(({ kind }) => kind !== "contact"));

  return { ...row, columns };
}

// Without a form on the page, a link to it opens the one on the home page
function openHomeContact(link: Item): Item {
  return link.detail === "#contact" ? { ...link, detail: "/#contact" } : link;
}

// The 404 page has no form, and is not counted
type SiteShellProps = { isFound?: boolean; children: ReactNode };

export async function SiteShell({ isFound = true, children }: SiteShellProps) {
  const { rows, master, colors, season } = await getSiteData();
  const notes = await readNotes();

  const links = { ...master.links, items: master.links.items.map(openHomeContact) };
  const shownRows = isFound ? rows : rows.map(removeContact);
  const shownMaster = isFound ? master : { ...master, links };

  return (
    <>
      <style id="site-colors">{paletteCss(colors.public)}</style>
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed text of this file */}
      <script dangerouslySetInnerHTML={{ __html: lightOnly }} />
      <div className="reading-progress fixed inset-x-0 top-0 z-40 h-0.75 origin-left bg-primary" aria-hidden="true" />
      <a
        href="#main"
        className="fixed -top-20 left-4 z-50 rounded-md bg-foreground px-4 py-3 text-background focus:top-4">
        {messages.nav.skip}
      </a>
      <SiteRows rows={shownRows} master={shownMaster} notes={notes}>
        <main id="main">{children}</main>
      </SiteRows>
      <ScrollEffects />
      <SeasonPicker choice={season} />
      {isFound && <VisitCounter />}
    </>
  );
}
