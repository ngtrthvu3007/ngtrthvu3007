"use client";
import { CheckOutlined, CopyOutlined, WarningOutlined } from "@ant-design/icons";
import { Alert, Button, ColorPicker, Flex } from "antd";
import { Fragment } from "react";
import { adminMessages } from "@/constants/adminMessages";
import { colorGroups, colorIds, modes, sourceModes } from "@/constants/colors";
import type { Area, ColorId, Colors, Source } from "@/types/colors";
import { hardestToRead, paletteCss } from "@/utils/colors";
import { keysOf } from "@/utils/object";
import { fill } from "@/utils/text";
import { AdminSection } from "./AdminSection";
import { useColors } from "./ColorsProvider";
import { CopyButton } from "./CopyButton";
import { SitePreview } from "./SitePreview";

const { colors: text } = adminMessages;
const areas: Area[] = ["public", "admin"];
const allSources: Source[] = [...areas, "original"];
const groups = keysOf(colorGroups);

const Contrast = ({ colors, id }: { colors: Colors; id: ColorId }) => {
  const found = hardestToRead(colors, id);
  if (!found) return null;
  const { shown, on, least, low } = found;
  return (
    <p
      title={fill(text.contrast, { ratio: shown, on, least })}
      className={`mt-1 font-mono text-tiny ${low ? "text-danger" : "text-muted-foreground"}`}>
      {low && <WarningOutlined className="me-1" />}
      {shown}:1
    </p>
  );
};

type ColorFieldProps = { name: string; color: string; onChange: (color: string) => void };

const ColorField = ({ name, color, onChange }: ColorFieldProps) => (
  <Flex align="center" gap={4}>
    <ColorPicker
      disabledAlpha
      disabledFormat
      format="hex"
      value={color}
      onChangeComplete={(picked) => onChange(picked.toHexString())}>
      <Button aria-label={name} className="font-mono text-tiny">
        <span className="size-4 rounded-sm border border-input" style={{ backgroundColor: color }} />
        {color}
      </Button>
    </ColorPicker>
    <CopyButton
      label={fill(text.copy, { hex: color })}
      icon={<CopyOutlined />}
      copy={() => navigator.clipboard.writeText(color)}
    />
  </Flex>
);

export function ColorSettings() {
  const { draft, sources, setColor, apply, startFrom } = useColors();
  const differences = (source: Source) =>
    sourceModes[source].flatMap((mode) => colorIds.filter((id) => draft[mode][id] !== sources[source][mode][id]))
      .length;
  const hard = modes.flatMap((mode) =>
    colorIds.flatMap((id) => {
      const found = hardestToRead(draft[mode], id);
      return found?.low ? [{ ...found, id, mode }] : [];
    }),
  );

  return (
    <div className="grid gap-x-10 gap-y-12 xl:grid-cols-[minmax(0,1fr)_26rem]">
      <AdminSection title={text.palette}>
        <div className="grid grid-cols-[1fr_auto_auto] items-center gap-x-6 text-sm max-sm:grid-cols-2">
          <span className="max-sm:hidden" />
          {modes.map((mode) => (
            <span key={mode} className="text-muted-foreground">
              {text.modes[mode]}
            </span>
          ))}
          {groups.map((group) => (
            <Fragment key={group}>
              <h3 className="col-span-full pt-6 pb-2 font-medium">{text.groups[group]}</h3>
              {colorGroups[group].map((id) => (
                <div key={id} className="col-span-full grid grid-cols-subgrid items-start border-t border-border py-2">
                  <div className="max-sm:col-span-full max-sm:mb-2">
                    <p className="font-mono">{id}</p>
                    <p className="text-tiny text-muted-foreground">{text.uses[id]}</p>
                  </div>
                  {modes.map((mode) => (
                    <div key={mode}>
                      <ColorField
                        name={fill(text.pick, { name: id, mode: text.modes[mode] })}
                        color={draft[mode][id]}
                        onChange={(color) => setColor(mode, id, color)}
                      />
                      <Contrast colors={draft[mode]} id={id} />
                    </div>
                  ))}
                </div>
              ))}
            </Fragment>
          ))}
        </div>
      </AdminSection>
      <section
        aria-label={text.preview}
        className="flex flex-col gap-3 max-xl:order-first xl:sticky xl:top-28 xl:h-[calc(100dvh-8rem)]">
        <Flex wrap align="center" gap="small" role="group" aria-label={text.applyTo}>
          <span className="text-sm text-muted-foreground">{text.applyTo}</span>
          {areas.map((area) => {
            const count = differences(area);
            return (
              <Button key={area} icon={!count && <CheckOutlined />} disabled={!count} onClick={() => apply(area)}>
                {text.sources[area]}
                {count > 0 && ` (${count})`}
              </Button>
            );
          })}
        </Flex>
        <Flex wrap align="center" gap={4} role="group" aria-label={text.startFrom}>
          <span className="text-sm text-muted-foreground">{text.startFrom}</span>
          {allSources.map((source) => (
            <Button
              key={source}
              type="text"
              size="small"
              disabled={!differences(source)}
              onClick={() => startFrom(source)}>
              {text.sources[source]}
            </Button>
          ))}
        </Flex>
        {hard.length > 0 && (
          <Alert
            type="warning"
            showIcon
            title={fill(text.low, { count: hard.length })}
            description={
              <ul className="max-h-32 overflow-y-auto text-tiny">
                {hard.map(({ id, mode, shown, on, least }) => (
                  <li key={`${mode}-${id}`}>
                    {fill(text.lowItem, { name: id, mode: text.modes[mode], ratio: shown, on, least })}
                  </li>
                ))}
              </ul>
            }
            className="text-sm"
          />
        )}
        <p className="text-tiny text-muted-foreground">{text.preview}</p>
        <SitePreview css={paletteCss(draft)} title={text.preview} />
      </section>
    </div>
  );
}
