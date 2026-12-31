"use client";
import { Flex, Segmented, Switch } from "antd";
import type { CSSProperties } from "react";
import { adminMessages } from "@/constants/adminMessages";
import { seasons } from "@/constants/seasons";
import { toOptions } from "@/utils/object";
import { fillText } from "@/utils/text";
import { SeasonScene } from "../SeasonScene";
import { AdminScreen } from "./AdminScreen";
import { AdminSection } from "./AdminSection";
import { useColors } from "./ColorsProvider";
import { useDraft } from "./DraftProvider";

const { seasons: text } = adminMessages;

const choices = toOptions(text.choices);
const dated = seasons.map(({ id, from, to }) => ({ id, days: fillText(text.days, { from, to }) }));
const drawings = dated.concat({ id: "everyday", days: text.otherDays });

export function SeasonSettings() {
  const { season, presence, changePart } = useDraft();
  const { sources } = useColors();

  // The drawing takes its colours from the page around it, and the admin can be dark
  const publicColors = Object.entries(sources.public.light).map(([id, color]) => [`--fuse-${id}`, color]);
  const paper: CSSProperties = Object.fromEntries(publicColors);

  return (
    <AdminScreen title={text.title} lead={text.lead} siteHref="/" saves>
      <AdminSection title={text.show}>
        <Segmented
          aria-label={text.show}
          options={choices}
          value={season}
          onChange={(choice) => changePart("season", () => choice)}
        />
      </AdminSection>
      <AdminSection title={text.presence}>
        <Flex gap="middle" align="center">
          <Switch
            aria-label={text.presenceSwitch}
            checked={presence}
            onChange={(isShown) => changePart("presence", () => isShown)}
          />
          {text.presenceSwitch}
        </Flex>
        <p className="mt-3 text-sm text-muted-foreground">{text.presenceHint}</p>
      </AdminSection>
      <AdminSection title={text.preview}>
        <p className="mb-5 text-sm text-muted-foreground">{text.previewHint}</p>
        <Flex wrap gap="large">
          {drawings.map(({ id, days }) => (
            <figure key={id}>
              <div style={paper} className="overflow-hidden rounded-md border border-border bg-background">
                <SeasonScene season={id} />
              </div>
              <figcaption className="mt-2 text-sm">
                {text.choices[id]} <span className="font-mono text-tiny text-muted-foreground">{days}</span>
              </figcaption>
            </figure>
          ))}
        </Flex>
      </AdminSection>
    </AdminScreen>
  );
}
