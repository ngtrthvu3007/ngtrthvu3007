import type { Item } from "@/types/item";
import { Link } from "./antd";

type NavLinksProps = { links: Item[]; className?: string; linkClassName?: string };

export function NavLinks({ links, className = "", linkClassName = "py-2 text-tiny" }: NavLinksProps) {
  return (
    <ul className={`flex flex-wrap gap-x-6 ${className}`}>
      {links.map(({ id, label, detail, external }) => (
        <li key={id}>
          <Link
            href={detail}
            target={external ? "_blank" : undefined}
            rel={external ? "noopener" : undefined}
            className={`inline-block font-mono leading-none text-muted-foreground hover:text-foreground ${linkClassName}`}>
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
