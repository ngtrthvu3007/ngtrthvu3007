import { site } from "@/constants/site";
import { messages } from "@/lib/messages";
import { Brand } from "./Brand";
import { NavLinks } from "./NavLinks";

const { nav } = messages;

export const headerLinks = [
  { label: nav.projects, href: "/#projects" },
  { label: nav.writing, href: site.writing },
  { label: nav.contact, href: "#contact" },
];

export function SiteHeader() {
  return (
    <header className="column flex flex-wrap items-center justify-between gap-x-2 pt-10 max-sm:pt-6">
      <a href="/">
        <Brand />
      </a>
      <nav aria-label={nav.label}>
        <NavLinks links={headerLinks} className="max-sm:gap-x-2.5" linkClassName="py-3 text-sm max-sm:text-tiny" />
      </nav>
    </header>
  );
}
