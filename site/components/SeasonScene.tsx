"use client";
import { Caveat } from "next/font/google";
import type { ReactNode } from "react";
import { messages } from "@/constants/messages";
import { useSeasonScene } from "@/hooks/useSeasonScene";
import type { Activity } from "@/types/activity";
import type { Season } from "@/types/season";
import { presenceLabel } from "@/utils/presence";

// Only for the wish, so only those who see a season load it
const hand = Caveat({ subsets: ["latin"], weight: "700", variable: "--font-hand", preload: false });

const dots = { active: "bg-success", asleep: "bg-accent-soft", away: "bg-warning" };

type SeasonSceneProps = {
  season: Season;
  activity?: Activity;
  onSite?: boolean;
  // Only on the site: behind the text of the whole page
  hasEffects?: boolean;
  isOpen?: boolean;
  // The switches of the visitor
  children?: ReactNode;
};

// On the site the character has the corner. In the admin there is only the drawing.
export function SeasonScene({ season, activity, onSite, hasEffects, isOpen = true, children }: SeasonSceneProps) {
  const presence = activity?.presence;
  const { cornerRef, pageRef, garlandRef, characterRef, work, sayHello, startShow, holdWork } = useSeasonScene(
    season,
    activity,
  );
  // Only where there is room beside the column: on a small screen it would lie on the text
  const place = onSite
    ? `fixed right-0 bottom-0 hidden motion-safe:animate-rise print:hidden ${isOpen ? "xl:block" : ""}`
    : "relative";
  // Hidden and not taken away, or the story would start again with every switch
  const effects = `pointer-events-none -z-10 print:hidden ${hasEffects ? "" : "hidden"}`;

  return (
    <>
      {onSite && (
        <>
          <canvas ref={pageRef} className={`fixed inset-0 size-full ${effects}`} />
          <canvas ref={garlandRef} className={`absolute inset-x-0 top-0 h-12 w-full ${effects}`} />
        </>
      )}
      <div className={`w-64 ${hand.variable} ${place}`}>
        <div className="relative">
          <canvas ref={cornerRef} className="block aspect-15/14 w-full font-mono" />
          {/* Over the character, and nothing else */}
          <button
            ref={characterRef}
            type="button"
            className="absolute bottom-0 h-[46%] w-[24%] -translate-x-1/2 cursor-pointer rounded-md"
            aria-label={messages.seasons[season]}
            onPointerEnter={sayHello}
            onClick={startShow}
          />
          {work && (
            <a
              href={work.url}
              target="_blank"
              rel="noopener"
              className="absolute inset-x-[2%] top-[10%] h-[37%] rounded-sm hover:bg-primary/10"
              onPointerEnter={() => holdWork(true)}
              onPointerLeave={() => holdWork(false)}
              // A click leaves the focus here, and that would hold it for ever
              onFocus={(event) => holdWork(event.currentTarget.matches(":focus-visible"))}
              onBlur={() => holdWork(false)}>
              <span className="sr-only">{work.label}</span>
            </a>
          )}
        </div>
        {(presence || children) && (
          <div className="flex flex-wrap items-center justify-center gap-x-1 pb-2">
            {presence && (
              <p className="flex w-full items-center justify-center gap-2 font-mono text-muted-foreground text-tiny">
                <span className={`size-2 rounded-full ${dots[presence.state]}`} aria-hidden="true" />
                {presenceLabel(presence)}
              </p>
            )}
            {children}
          </div>
        )}
      </div>
    </>
  );
}
