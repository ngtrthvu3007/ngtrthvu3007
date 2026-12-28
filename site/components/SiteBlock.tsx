import type { Block } from "@/types/layout";
import type { MasterData } from "@/types/masterData";
import type { PlainNote } from "@/types/note";
import { shown } from "@/utils/items";
import { fileIn, linksIn } from "@/utils/masterData";
import { topicsIn } from "@/utils/note";
import { notePath } from "@/utils/paths";
import { Link, Paragraph, Title } from "./antd";
import { Brand } from "./Brand";
import { BuiltWith } from "./BuiltWith";
import { ContactForm } from "./ContactForm";
import { CopyText } from "./CopyText";
import { NavLinks } from "./NavLinks";

type SiteBlockProps = { block: Block; master: MasterData; notes: PlainNote[] };

export function SiteBlock({ block: { kind, values, links = [] }, master, notes }: SiteBlockProps) {
  const shownLinks = shown(linksIn(master, links));
  const title = values.title && <p className="text-sm/[1.7] font-medium text-foreground">{values.title}</p>;

  switch (kind) {
    case "logo": {
      const [logo] = master.logo.items;
      if (!logo) return null;
      const brand = <Brand name={logo.label} ending={logo.detail} image={fileIn(master, logo)} />;
      return values.home ? <a href="/">{brand}</a> : brand;
    }
    case "links": {
      const inRow = values.direction === "row";
      return (
        <nav aria-label={String(values.name ?? "") || undefined}>
          <NavLinks
            links={shownLinks}
            className={inRow ? "max-sm:gap-x-2.5" : "flex-col"}
            linkClassName={inRow ? "py-3 text-sm max-sm:text-tiny" : undefined}
          />
        </nav>
      );
    }
    case "text":
      return (
        <>
          {title}
          <p
            className={`whitespace-pre-line ${
              values.look === "small"
                ? "pt-5 pb-2 font-mono text-tiny/none text-muted-foreground"
                : "text-sm/[1.7] text-foreground"
            }`}>
            {values.text}
          </p>
        </>
      );
    case "contact": {
      const href = master.links.items.find(({ id }) => id === values.email)?.detail ?? "";
      const email = href.replace("mailto:", "");
      const address = email && (
        <CopyText
          text={email}
          className="flex flex-wrap items-center gap-x-3 font-mono text-tiny [&_button]:min-h-11">
          <Link href={href} className="font-mono text-tiny wrap-anywhere hairline">
            {email}
          </Link>
        </CopyText>
      );
      return (
        <section aria-labelledby="contact-h">
          <Title level={2} id="contact-h" className="rise-in-view text-[1.375rem]/[1.3] font-medium tracking-[-0.02em]">
            {values.title}
          </Title>
          <Paragraph type="secondary" className="rise-in-view mt-2 mb-0">
            {values.lead}
          </Paragraph>
          {values.showForm ? <ContactForm>{address}</ContactForm> : address}
        </section>
      );
    }
    case "image":
      return (
        values.image && (
          <img src={String(values.image)} alt={String(values.alt ?? "")} loading="lazy" className="rounded-md" />
        )
      );
    case "notes":
      return (
        <>
          {title}
          <ul>
            {notes
              .filter(({ tags }) => !values.catalog || topicsIn(master, tags)[0]?.catalog === values.catalog)
              .slice(0, Number(values.count) || 0)
              .map(({ slug, title }) => (
                <li key={slug} className="py-1.5 text-sm/[1.6]">
                  <Link href={notePath(slug)} className="text-sm text-muted-foreground hover:text-foreground">
                    {title}
                  </Link>
                </li>
              ))}
          </ul>
        </>
      );
    case "builtWith":
      return <BuiltWith text={String(values.text ?? "")} links={shownLinks} master={master} />;
  }
}
