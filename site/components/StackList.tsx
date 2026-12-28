import type { ToolsDisplay } from "@/constants/tools";
import { ToolIcon } from "./ToolIcon";

type StackListProps = {
  ids: string[];
  tools: { id: string; label: string; icon?: string }[];
  label: string;
  display: ToolsDisplay;
  className?: string;
};

export function StackList({ ids, tools, label, display, className = "" }: StackListProps) {
  const chosen = ids.flatMap((id) => tools.find((tool) => tool.id === id) ?? []);

  if (display === "label")
    return (
      <p className={`font-mono text-tiny/[1.4] text-muted-foreground ${className}`}>
        {chosen.map((tool) => tool.label).join(" · ")}
      </p>
    );

  return (
    <ul
      aria-label={label}
      className={`flex flex-wrap gap-5 font-mono text-tiny/none text-muted-foreground ${className}`}>
      {chosen.map((tool) => (
        <li key={tool.id} className="inline-flex items-center gap-2">
          {tool.icon && <ToolIcon src={tool.icon} />}
          {tool.label}
        </li>
      ))}
    </ul>
  );
}
