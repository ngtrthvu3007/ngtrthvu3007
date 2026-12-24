import { patterns } from "@/constants/patterns";

type StackListProps = { tools: string[]; label: string; className?: string };

export function StackList({ tools, label, className = "" }: StackListProps) {
  return (
    <ul
      aria-label={label}
      className={`flex flex-wrap gap-5 font-mono text-tiny/none text-muted-foreground ${className}`}>
      {tools.map((tool) => (
        <li key={tool} className="inline-flex items-center gap-2">
          <img
            src={`/stack/${tool.toLowerCase().replace(patterns.iconNameSeparator, "")}.svg`}
            width="16"
            height="16"
            alt=""
            fetchPriority="low"
            className="size-4"
          />
          {tool}
        </li>
      ))}
    </ul>
  );
}
