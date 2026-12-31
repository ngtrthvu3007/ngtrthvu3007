"use client";
import { Alert } from "antd";
import { useEffect, useState } from "react";
import { adminMessages } from "@/constants/adminMessages";
import { startAddress } from "@/constants/adminPath";
import type { AdminStart } from "@/types/admin";
import { readAdminData } from "@/utils/browser";
import { markOwnBrowser } from "@/utils/visitBrowser";
import { AdminScreens } from "./AdminScreens";
import { AdminShell } from "./AdminShell";
import { ColorsProvider } from "./ColorsProvider";
import { DraftProvider } from "./DraftProvider";
import { Loading } from "./Loading";
import { NotesProvider } from "./NotesProvider";
import { SaveProvider } from "./SaveProvider";

export function AdminApp() {
  const [start, setStart] = useState<AdminStart>();
  const [failed, setFailed] = useState(false);

  // The visits of the owner are not counted
  useEffect(markOwnBrowser, []);

  useEffect(() => {
    readAdminData<AdminStart>(startAddress)
      .then(setStart)
      .catch(() => setFailed(true));
  }, []);

  if (failed) {
    return <Alert type="error" showIcon role="alert" title={adminMessages.loadFailed} className="m-10 text-sm" />;
  }

  if (!start) return <Loading className="min-h-dvh" />;

  const { data, etag, published, problem, notes, cvDay, live } = start;

  return (
    <ColorsProvider initial={data.colors}>
      <DraftProvider initial={data}>
        <SaveProvider state={{ etag, published, problem }}>
          <NotesProvider initial={notes}>
            <AdminShell>
              <AdminScreens savedCvDay={cvDay} live={live} />
            </AdminShell>
          </NotesProvider>
        </SaveProvider>
      </DraftProvider>
    </ColorsProvider>
  );
}
