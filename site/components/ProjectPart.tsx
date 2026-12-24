import type { ReactNode } from "react";
import { Paragraph, Title } from "./antd";

type ProjectPartProps = { title: string; paragraphs?: string[]; children?: ReactNode };

export function ProjectPart({ title, paragraphs = [], children }: ProjectPartProps) {
  return (
    <section className="rise-in-view mt-12 max-sm:mt-10">
      <Title level={2} className="mb-4 text-2xl/tight font-medium tracking-tight text-balance">
        {title}
      </Title>
      {paragraphs.map((paragraph) => (
        <Paragraph key={paragraph} type="secondary" className="mb-4 text-pretty last:mb-0">
          {paragraph}
        </Paragraph>
      ))}
      {children}
    </section>
  );
}
