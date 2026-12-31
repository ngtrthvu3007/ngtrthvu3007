"use client";
import { Alert, Button } from "antd";
import { createContext, type ReactNode, useContext, useEffect, useState } from "react";
import { adminMessages } from "@/constants/adminMessages";
import { publishDraft, saveDraft } from "@/lib/siteActions";
import type { DraftState } from "@/types/site";
import { pack } from "@/utils/pack";
import { toSavedSite } from "@/utils/siteData";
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

// Pages, Projects, Layout, Master data, Colors, Seasons, SEO and the settings of Writing are one draft:
// saved together and published together
export function SaveProvider({ state, children }: { state: Omit<DraftState, "data">; children: ReactNode }) {
  const { parts } = useDraft();
  const { draft, sources } = useColors();
  const site = toSavedSite({ ...parts, colors: { draft, public: sources.public, admin: sources.admin } });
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

  const save = async () => {
    if (!changed) return { etag: saved.etag };

    const result = await saveDraft(pack(site), saved.etag);
    if (!result.problem) setSaved({ json, etag: result.etag, published: false });

    return result;
  };

  const publish = async (etag: string) => {
    const result = await publishDraft(etag);
    if (!result.problem) setSaved({ json, etag, published: true });

    return result.problem;
  };

  // Publishing saves first. Gives back what went wrong.
  const store = async (task: Busy) => {
    const { etag, problem } = await save();
    if (problem) return problem;

    return task === "publish" && etag ? publish(etag) : undefined;
  };

  const run = async (task: Busy) => {
    setBusy(task);
    setProblem(await store(task).catch(() => text.failed));
    setBusy(undefined);
  };

  return (
    <SaveContext value={{ changed, published: saved.published, off: Boolean(state.problem), problem, busy, run }}>
      {children}
    </SaveContext>
  );
}

function useSave() {
  const context = useContext(SaveContext);
  if (!context) throw new Error("useSave needs SaveProvider");
  return context;
}

function stateLabel(changed: boolean, published: boolean) {
  if (changed) return text.unsaved;

  return published ? text.published : text.waiting;
}

export function SaveButtons() {
  const { changed, published, off, busy, run } = useSave();
  const cannotSave = off || !changed || busy === "publish";
  const cannotPublish = off || (!changed && published) || busy === "save";

  return (
    <>
      <p role="status" className="self-center text-tiny text-muted-foreground">
        {!off && stateLabel(changed, published)}
      </p>
      <Button disabled={cannotSave} loading={busy === "save"} onClick={() => run("save")}>
        {common.save}
      </Button>
      <Button type="primary" disabled={cannotPublish} loading={busy === "publish"} onClick={() => run("publish")}>
        {text.publish}
      </Button>
    </>
  );
}

export function SaveProblem() {
  const { problem } = useSave();
  return problem && <Alert type="error" showIcon role="alert" title={problem} className="mb-8 text-sm" />;
}
