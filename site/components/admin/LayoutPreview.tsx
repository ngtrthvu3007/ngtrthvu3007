"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { adminMessages } from "@/constants/adminMessages";
import type { Row } from "@/types/layout";
import type { Page } from "@/types/site";
import { paletteCss } from "@/utils/colors";
import { PageRows } from "../PageRows";
import { SiteRows } from "../SiteRows";
import { useColors } from "./ColorsProvider";
import { useDraft } from "./DraftProvider";
import type { ServerContent } from "./RowsBlock";

// The rows of Layout, and the page inside them
type LayoutPreviewProps = { rows: Row[]; page?: Page; content: ServerContent; phone: boolean };

// The home page as the server sends it, emptied: only its styles are used
async function readShell() {
  const response = await fetch("/");
  const html = await response.text();
  const page = new DOMParser().parseFromString(html, "text/html");

  page.querySelectorAll("script, link[as=script]").forEach((script) => script.remove());
  page.body.replaceChildren();

  return page.documentElement.outerHTML;
}

// The same components as on the site, drawn from the draft
export function LayoutPreview({ rows, page, content, phone }: LayoutPreviewProps) {
  const [shell, setShell] = useState("");
  const [body, setBody] = useState<HTMLElement>();
  const { master, projects, announcements, writing } = useDraft();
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
          <div inert className="min-h-dvh">
            <style>{paletteCss(sources.public)}</style>
            <SiteRows rows={rows} master={master} notes={content.notes}>
              <main>
                {page && <PageRows page={page} content={{ ...content, master, projects, announcements, writing }} />}
              </main>
            </SiteRows>
          </div>,
          body,
        )}
    </>
  );
}
