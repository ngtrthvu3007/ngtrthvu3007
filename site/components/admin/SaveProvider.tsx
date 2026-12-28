"use client";
import { Alert, Button } from "antd";
import { createContext, type ReactNode, useContext, useEffect, useState } from "react";
import { adminMessages } from "@/constants/adminMessages";
import { publishDraft, saveDraft } from "@/lib/siteActions";
import type { DraftState } from "@/types/site";
import { pack } from "@/utils/siteData";
import { useColors } from "./ColorsProvider";
import { useDraft } from "./DraftProvider";

const { common, save: text } = adminMessages;

type Busy = "save" | "publish";
type SaveControl = {
  changed: boolean;
  published: boolean;
  off: boolean;
  problem?: string;
  busy?: Busy;
  run: (task: Busy) => void;
};

const SaveContext = createContext<SaveControl | null>(null);

// Home, Projects, Layout, Master data, Colors, SEO and the settings of Writing are one draft: saved together and published together
export function SaveProvider({ state, children }: { state: Omit<DraftState, "data">; children: ReactNode }) {
  const { master, rows, home, projects, writing, seo } = useDraft();
  const { draft, sources } = useColors();
  const site = pack({
    master,
    rows,
    home,
    projects,
    writing,
    seo,
    colors: { draft, public: sources.public, admin: sources.admin },
  });
  const json = JSON.stringify(site);
  const [saved, setSaved] = useState({ json, etag: state.etag, published: state.published });
  const [problem, setProblem] = useState(state.problem);
  const [busy, setBusy] = useState<Busy>();
  const changed = json !== saved.json;

  useEffect(() => {
    if (!changed) return;
    const ask = (event: BeforeUnloadEvent) => event.preventDefault();
    addEventListener("beforeunload", ask);
    return () => removeEventListener("beforeunload", ask);
  }, [changed]);

  const store = async (publish: boolean) => {
    let { etag } = saved;
    if (changed) {
      const result = await saveDraft(site, etag);
      if (result.problem) return result.problem;
      etag = result.etag;
      setSaved({ json, etag, published: false });
    }
    if (!publish || !etag) return undefined;
    const result = await publishDraft(etag);
    if (!result.problem) setSaved({ json, etag, published: true });
    return result.problem;
  };
  const run = async (task: Busy) => {
    setBusy(task);
    setProblem(await store(task === "publish").catch(() => text.failed));
    setBusy(undefined);
  };

  return (
    <SaveContext value={{ changed, published: saved.published, off: Boolean(state.problem), problem, busy, run }}>
      {children}
    </SaveContext>
  );
}

const useSave = () => {
  const context = useContext(SaveContext);
  if (!context) throw new Error("useSave needs SaveProvider");
  return context;
};

export function SaveButtons() {
  const { changed, published, off, busy, run } = useSave();
  const state = changed ? text.unsaved : published ? text.published : text.waiting;

  return (
    <>
      <p role="status" className="self-center text-tiny text-muted-foreground">
        {!off && state}
      </p>
      <Button disabled={off || !changed || busy === "publish"} loading={busy === "save"} onClick={() => run("save")}>
        {common.save}
      </Button>
      <Button
        type="primary"
        disabled={off || (!changed && published) || busy === "save"}
        loading={busy === "publish"}
        onClick={() => run("publish")}>
        {text.publish}
      </Button>
    </>
  );
}

export function SaveProblem() {
  const { problem } = useSave();
  return problem && <Alert type="error" showIcon role="alert" title={problem} className="mb-8 text-sm" />;
}
