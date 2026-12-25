import type { ReactNode } from "react";
import { messages } from "@/lib/messages";
import { ScrollEffects } from "./ScrollEffects";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

// The public site is always light. Choosing a mode in an admin tab reaches the other open tabs through this event,
// so it is stopped here. It has to be an inline script: it must listen before the theme library does.
const lightOnly = `addEventListener("storage",e=>{if(e.key==="tw-fuse-mode")e.stopImmediatePropagation()})`;

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: lightOnly }} />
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
