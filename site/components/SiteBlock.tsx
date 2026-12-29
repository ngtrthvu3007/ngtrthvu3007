import type { Item, Value, Values } from "@/types/item";
import type { Block } from "@/types/layout";
import type { MasterData } from "@/types/masterData";
import type { PlainNote } from "@/types/note";
import { withoutHidden } from "@/utils/items";
import { findImageFile, findLinks } from "@/utils/masterData";
import { findTopics } from "@/utils/note";
import { notePath } from "@/utils/page";
import { Link, Paragraph, Title } from "./antd";
import { Brand } from "./Brand";
import { BuiltWith } from "./BuiltWith";
import { ContactForm } from "./ContactForm";
import { CopyText } from "./CopyText";
import { NavLinks } from "./NavLinks";

function BlockTitle({ title }: { title?: Value }) {
  return title && <p className="text-sm/[1.7] font-medium text-foreground">{title}</p>;
}

type PartProps = { values: Values; master: MasterData };

function Logo({ values, master }: PartProps) {
  const [logo] = master.logo.items;
  if (!logo) return null;

  const brand = <Brand name={logo.label} ending={logo.detail} image={findImageFile(master, logo)} />;

  return values.home ? <a href="/">{brand}</a> : brand;
}

function Links({ values, links }: { values: Values; links: Item[] }) {
  const inRow = values.direction === "row";

  return (
    <nav aria-label={String(values.name ?? "") || undefined}>
      <NavLinks
        links={links}
        className={inRow ? "max-sm:gap-x-2.5" : "flex-col"}
        linkClassName={inRow ? "py-3 text-sm max-sm:text-tiny" : undefined}
      />
    </nav>
  );
}

const smallText = "pt-5 pb-2 font-mono text-tiny/none text-muted-foreground";
const normalText = "text-sm/[1.7] text-foreground";

function Text({ values }: { values: Values }) {
  return (
    <>
      <BlockTitle title={values.title} />
      <p className={`whitespace-pre-line ${values.look === "small" ? smallText : normalText}`}>{values.text}</p>
    </>
  );
}

function Contact({ values, master }: PartProps) {
  const link = master.links.items.find(({ id }) => id === values.email);
  const href = link?.detail ?? "";
  const email = href.replace("mailto:", "");

  const address = email && (
    <CopyText text={email} className="flex flex-wrap items-center gap-x-3 font-mono text-tiny [&_button]:min-h-11">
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

function Notes({ values, master, notes }: PartProps & { notes: PlainNote[] }) {
  // A note is in the catalog of its topics
  const isWanted = ({ tags }: PlainNote) => {
    const [topic] = findTopics(master, tags);

    return !values.catalog || topic?.catalog === values.catalog;
  };

  const count = Number(values.count) || 0;
  const shownNotes = notes.filter(isWanted).slice(0, count);

  return (
    <>
      <BlockTitle title={values.title} />
      <ul>
        {shownNotes.map(({ slug, title }) => (
          <li key={slug} className="py-1.5 text-sm/[1.6]">
            <Link href={notePath(slug)} className="text-sm text-muted-foreground hover:text-foreground">
              {title}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

type SiteBlockProps = { block: Block; master: MasterData; notes: PlainNote[] };

export function SiteBlock({ block, master, notes }: SiteBlockProps) {
  const { kind, values, links = [] } = block;
  const shownLinks = withoutHidden(findLinks(master, links));

  switch (kind) {
    case "logo":
      return <Logo values={values} master={master} />;
    case "links":
      return <Links values={values} links={shownLinks} />;
    case "text":
      return <Text values={values} />;
    case "contact":
      return <Contact values={values} master={master} />;
    case "image":
      return (
        values.image && (
          <img src={String(values.image)} alt={String(values.alt ?? "")} loading="lazy" className="rounded-md" />
        )
      );
    case "notes":
      return <Notes values={values} master={master} notes={notes} />;
    case "builtWith":
      return <BuiltWith text={String(values.text ?? "")} links={shownLinks} master={master} />;
  }
}
