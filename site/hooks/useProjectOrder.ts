import { useState } from "react";
import { saveProjectOrder } from "@/lib/adminActions";
import type { Project } from "@/lib/content";
import { useSave } from "./useSave";

export function useProjectOrder(initial: Project[], initialVersion: string | null) {
  const [projects, setProjects] = useState(initial);
  const [version, setVersion] = useState(initialVersion);
  const { save, saving } = useSave();

  const move = async (from: number, to: number) => {
    const next = projects.toSpliced(from, 1).toSpliced(to, 0, projects[from]);
    setProjects(next);
    const result = await save(() =>
      saveProjectOrder(
        next.map((project) => project.name),
        version,
      ),
    );
    if (result.ok) setVersion(result.value.version);
    else setProjects(projects);
  };

  return { projects, saving, move };
}
