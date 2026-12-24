import { Link } from "./antd";

type NavLink = { label: string; href: string; external?: boolean };

export function NavLinks({
  links,
  className = "",
  linkClassName = "py-2 text-tiny",
}: {
  links: NavLink[];
  className?: string;
  linkClassName?: string;
}) {
  return (
    <ul className={`flex flex-wrap gap-x-6 ${className}`}>
      {links.map(({ label, href, external }) => (
        <li key={label}>
          <Link
            href={href}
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
