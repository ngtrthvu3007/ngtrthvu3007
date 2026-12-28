import { dependencies } from "@/package.json";
import type { Item } from "@/types/item";
import type { MasterData } from "@/types/masterData";
import { fileIn } from "@/utils/masterData";
import { Link } from "./antd";

// The code knows the version of tw-fuse it runs on. Any other version is typed.
export const versionOf = ({ label, version }: Item) =>
  version || (label === "tw-fuse" ? `v${dependencies["tw-fuse"]}` : "");

const list = new Intl.ListFormat("en");

export function BuiltWith({ text, links, master }: { text: string; links: Item[]; master: MasterData }) {
  const parts = list.formatToParts(links.map(({ id }) => id));

  return (
    <p className="text-sm/[1.7] text-muted-foreground">
      {text}{" "}
      {parts.map(({ type, value }, index) => {
        const link = type === "element" && links.find(({ id }) => id === value);
        if (!link) return value;
        const icon = fileIn(master, link);
        const version = versionOf(link);
        return (
          <span key={index} className="inline-block max-w-full wrap-anywhere">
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
      })}
    </p>
  );
}
