import { site } from "@/constants/site";
import type { Release } from "@/types/project";
import { Link } from "./antd";
import { Day } from "./Section";

export function ReleaseItem({ release: { project, version, date }, label }: { release: Release; label: string }) {
  return (
    <li className="flex items-baseline justify-between gap-4 py-1 first:pt-3">
      <Link
        href={`${site.github}/${project}/releases/tag/${encodeURIComponent(version)}`}
        target="_blank"
        rel="noopener"
        className="text-sm/[1.6] hairline">
        {label}
      </Link>
      <Day date={date} />
    </li>
  );
}
