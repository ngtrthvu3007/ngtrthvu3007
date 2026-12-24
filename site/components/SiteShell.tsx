import type { ReactNode } from "react";
import { messages } from "@/lib/messages";
import { ScrollEffects } from "./ScrollEffects";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="reading-progress fixed inset-x-0 top-0 z-40 h-0.75 origin-left bg-primary" aria-hidden="true" />
      <a
        href="#main"
        className="fixed -top-20 left-4 z-50 rounded-md bg-foreground px-4 py-3 text-background focus:top-4">
        {messages.nav.skip}
      </a>
      <SiteHeader />
      <main id="main" className="column">
        {children}
      </main>
      <SiteFooter />
      <ScrollEffects />
    </>
  );
}
