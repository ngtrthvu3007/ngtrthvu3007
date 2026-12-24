import { site } from "@/constants/site";
import { messages } from "@/lib/messages";
import { getSettings } from "@/lib/settings";
import { dependencies } from "@/package.json";
import { Link, Paragraph, Title } from "./antd";
import { Brand } from "./Brand";
import { ContactForm } from "./ContactForm";
import { CopyText } from "./CopyText";
import { NavLinks } from "./NavLinks";

const { contact, footer, nav } = messages;

const siteLinks = [
  { label: nav.projects, href: "/#projects" },
  { label: nav.writing, href: site.writing },
  { label: nav.rss, href: site.feed },
];

const profileLinks = [
  { label: nav.github, href: site.github, external: true },
  { label: nav.linkedin, href: site.linkedin, external: true },
  { label: nav.cv, href: site.cv, external: true },
];

export async function SiteFooter() {
  const settings = await getSettings();

  return (
    <footer
      id="contact"
      aria-labelledby="contact-h"
      className="column mt-[clamp(4rem,10vw,6rem)] border-t border-border pt-10 pb-12">
      <Title level={2} id="contact-h" className="rise-in-view text-[1.375rem]/[1.3] font-medium tracking-[-0.02em]">
        {contact.title}
      </Title>
      <Paragraph type="secondary" className="rise-in-view mt-2 mb-0">
        {contact.lead}
      </Paragraph>
      <ContactForm rules={settings.contact}>
        <CopyText
          text={site.email}
          className="flex flex-wrap items-center gap-x-3 font-mono text-tiny [&_button]:min-h-11">
          <Link href={`mailto:${site.email}`} className="font-mono text-tiny wrap-anywhere hairline">
            {site.email}
          </Link>
        </CopyText>
      </ContactForm>
      <div className="rise-in-view mt-14 grid grid-cols-[1fr_auto_auto] gap-x-16 gap-y-6 border-t border-border pt-8 max-sm:grid-cols-2">
        <div className="flex flex-col items-start max-sm:col-span-full">
          <a href="/">
            <Brand />
          </a>
          <p className="mt-2 text-sm/[1.7] text-foreground">{footer.madeBy}</p>
          <p className="text-sm/[1.7] text-muted-foreground">
            {footer.builtWith}{" "}
            <img
              src="/projects/tw-fuse.svg"
              loading="lazy"
              width="16"
              height="16"
              alt=""
              className="mx-0.5 inline size-4 align-[-0.1875em]"
            />{" "}
            <Link
              href="https://www.npmjs.com/package/tw-fuse"
              target="_blank"
              rel="noopener"
              className="text-sm hairline">
              tw-fuse
            </Link>{" "}
            <span className="font-mono text-tiny">v{dependencies["tw-fuse"]}</span>
          </p>
          <p className="mt-auto pt-5 pb-2 font-mono text-tiny/none text-muted-foreground">{footer.copyright}</p>
        </div>
        <nav aria-label={footer.siteLabel}>
          <NavLinks links={siteLinks} className="flex-col" />
        </nav>
        <nav aria-label={footer.profilesLabel}>
          <NavLinks links={profileLinks} className="flex-col" />
        </nav>
      </div>
    </footer>
  );
}
