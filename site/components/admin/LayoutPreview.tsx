"use client";
import { type ComponentProps, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { adminMessages } from "@/constants/adminMessages";
import type { Row } from "@/types/layout";
import { paletteCss } from "@/utils/colors";
import { shown } from "@/utils/items";
import { HomeSections } from "../HomeSections";
import { SiteRows } from "../SiteRows";
import { useColors } from "./ColorsProvider";
import { useDraft } from "./DraftProvider";

export type HomeContent = Pick<ComponentProps<typeof HomeSections>, "releases" | "notes">;
type LayoutPreviewProps = { rows: Row[]; content: HomeContent; phone: boolean };

// The home page as the server sends it, emptied: only its styles are used
const readShell = async () => {
  const page = new DOMParser().parseFromString(await (await fetch("/")).text(), "text/html");
  page.querySelectorAll("script, link[as=script]").forEach((script) => script.remove());
  page.body.replaceChildren();
  return page.documentElement.outerHTML;
};

// The same components as on the site, drawn from the draft
export function LayoutPreview({ rows, content, phone }: LayoutPreviewProps) {
  const [shell, setShell] = useState("");
  const [body, setBody] = useState<HTMLElement>();
  const { master, home, projects } = useDraft();
  const { sources } = useColors();

  useEffect(() => {
    readShell().then(setShell);
  }, []);

  return (
    <>
      <iframe
        srcDoc={shell}
        title={adminMessages.layout.preview}
        onLoad={({ currentTarget }) => setBody(currentTarget.contentDocument?.body)}
        className={`mx-auto block h-[75dvh] w-full rounded-md border border-border ${phone ? "max-w-98" : ""}`}
      />
      {body &&
        shell &&
        createPortal(
          <div inert>
            <style>{paletteCss(sources.public)}</style>
            <SiteRows rows={rows} master={master} notes={content.notes}>
              <main>
                <HomeSections home={home} master={master} projects={shown(projects)} {...content} />
              </main>
            </SiteRows>
          </div>,
          body,
        )}
    </>
  );
}
