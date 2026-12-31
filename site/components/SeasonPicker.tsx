"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { messages } from "@/constants/messages";
import { activityAddress } from "@/constants/seasons";
import type { Activity } from "@/types/activity";
import type { Season, SeasonChoice } from "@/types/season";
import { findSeason } from "@/utils/season";
import { isSwitchedOff, rememberSwitch } from "@/utils/visitorChoice";
import { IconButton } from "./IconButton";

// Without one nobody loads it
const SeasonScene = dynamic(() => import("./SeasonScene").then(({ SeasonScene }) => SeasonScene), { ssr: false });

const { character: text } = messages;

async function readActivity(): Promise<Activity | undefined> {
  const response = await fetch(activityAddress);

  return response.ok ? response.json() : undefined;
}

type Shown = { season: Season; activity?: Activity };

export function SeasonPicker({ choice }: { choice: SeasonChoice }) {
  const [shown, setShown] = useState<Shown>();
  const [hasEffects, setHasEffects] = useState(true);
  const [isOpen, setIsOpen] = useState(true);

  useEffect(() => {
    // The day of the visitor, which the server does not know
    const day = new Date().toLocaleDateString("sv-SE");
    const season = findSeason(day, choice);

    if (!season) return;

    setHasEffects(!isSwitchedOff("effects"));
    setIsOpen(!isSwitchedOff("character"));

    const show = (activity?: Activity) => setShown({ season, activity });

    readActivity().then(show, () => show());
  }, [choice]);

  if (!shown) return null;

  const { season, activity } = shown;
  // Only a season has something for the whole page
  const isFestive = season !== "everyday";

  const switchEffects = () => {
    rememberSwitch("effects", !hasEffects);
    setHasEffects(!hasEffects);
  };

  const switchCharacter = () => {
    rememberSwitch("character", !isOpen);
    setIsOpen(!isOpen);
  };

  const effectsButton = {
    icon: hasEffects ? "effects" : "effectsOff",
    label: hasEffects ? text.effectsOff : text.effectsOn,
    onClick: switchEffects,
  } as const;

  return (
    <>
      {(isOpen || (isFestive && hasEffects)) && (
        <SeasonScene season={season} activity={activity} onSite hasEffects={isFestive && hasEffects} isOpen={isOpen}>
          {isFestive && <IconButton {...effectsButton} />}
          <IconButton icon="close" label={text.close} onClick={switchCharacter} />
        </SeasonScene>
      )}
      {/* Where there is no corner, or it was closed: in the empty space under the footer.
          Not in the flow, because the footer is sticky and would slide over it. */}
      <p className={`absolute inset-x-0 bottom-2 flex justify-center gap-4 print:hidden ${isOpen ? "xl:hidden" : ""}`}>
        {isFestive && <IconButton {...effectsButton} hasText />}
        {!isOpen && (
          <span className="hidden xl:block">
            <IconButton icon="character" label={text.show} onClick={switchCharacter} hasText />
          </span>
        )}
      </p>
    </>
  );
}
