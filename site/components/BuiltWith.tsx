import { dependencies } from "@/package.json";
import type { Item } from "@/types/item";
import type { MasterData } from "@/types/masterData";
import { indexById } from "@/utils/items";
import { findImageFile } from "@/utils/masterData";
import { Link } from "./antd";

// The code knows the version of tw-fuse it runs on. Any other version is typed.
export function findVersion({ label, version }: Item) {
  if (version) return version;

  return label === "tw-fuse" ? `v${dependencies["tw-fuse"]}` : "";
}

const list = new Intl.ListFormat("en");

type BuiltLinkProps = { link: Item; master: MasterData };

function BuiltLink({ link, master }: BuiltLinkProps) {
  const icon = findImageFile(master, link);
  const version = findVersion(link);

  return (
    <span className="inline-block max-w-full wrap-anywhere">
      {icon && (
        <img
          src={icon}
          loading="lazy"
          width="16"
          height="16"
          alt=""
          className="me-1.5 inline size-4 object-contain align-[-0.1875em]"
        />
      )}
      <Link
        href={link.detail}
        target={link.external ? "_blank" : undefined}
        rel={link.external ? "noopener" : undefined}
        className="text-sm hairline">
        {link.label}
      </Link>
      {version && <span className="font-mono text-tiny"> {version}</span>}
    </span>
  );
}

type BuiltWithProps = { text: string; links: Item[]; master: MasterData };

export function BuiltWith({ text, links, master }: BuiltWithProps) {
  const linksById = indexById(links);
  // The ids and the words between them, like ", " and " and "
  const parts = list.formatToParts(links.map(({ id }) => id));

  return (
    <p className="text-sm/[1.7] text-muted-foreground">
      {text}{" "}
      {parts.map(({ type, value }, index) => {
        const link = type === "element" && linksById.get(value);

        // biome-ignore lint/suspicious/noArrayIndexKey: the parts have no name, and never move
        return link ? <BuiltLink key={index} link={link} master={master} /> : value;
      })}
    </p>
  );
}
