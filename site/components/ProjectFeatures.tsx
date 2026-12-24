import type { Project } from "@/lib/content";
import { Paragraph, Title } from "./antd";
import { ProjectMedia } from "./ProjectMedia";
import { ProjectPart } from "./ProjectPart";

export function ProjectFeatures({ features: { title, items } }: { features: Project["features"] }) {
  return (
    <ProjectPart title={title}>
      <ul className="grid grid-cols-2 gap-6 max-sm:grid-cols-1">
        {items.map((item) => (
          <li key={item.title} className={item.image ? "" : "border-t border-border pt-4"}>
            {item.image && <ProjectMedia media={item.image} />}
            <Title level={3} className={`text-base/[1.5] font-medium ${item.image ? "mt-4" : ""}`}>
              {item.title}
            </Title>
            <Paragraph type="secondary" className="mt-1 mb-0 text-sm/[1.6] text-pretty">
              {item.text}
            </Paragraph>
          </li>
        ))}
      </ul>
    </ProjectPart>
  );
}
