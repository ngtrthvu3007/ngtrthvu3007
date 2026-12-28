import type { ReactNode } from "react";
import { Title } from "./antd";

type ProjectPartProps = { title: string; children: ReactNode };

export function ProjectPart({ title, children }: ProjectPartProps) {
  return (
    <section className="rise-in-view mt-12 max-sm:mt-10">
      <Title level={2} className="mb-4 text-2xl/[1.25] font-medium tracking-[-0.025em] text-balance">
        {title}
      </Title>
      {children}
    </section>
  );
}
