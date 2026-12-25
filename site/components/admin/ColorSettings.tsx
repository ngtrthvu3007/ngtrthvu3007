"use client";
import { CheckOutlined, CopyOutlined } from "@ant-design/icons";
import { Button, ColorPicker, Flex } from "antd";
import { Fragment } from "react";
import { type Area, areaModes, colorGroups, colorIds, modes, paletteCss } from "@/lib/colors";
import { adminMessages } from "@/lib/adminMessages";
import { fill } from "@/lib/messages";
import { AdminSection } from "./AdminSection";
import { useColors } from "./ColorsProvider";
import { CopyButton } from "./CopyButton";
import { SitePreview } from "./SitePreview";

const { colors: text } = adminMessages;
const areas: Area[] = ["public", "admin"];
const groups = Object.keys(colorGroups) as (keyof typeof colorGroups)[];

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
  const { draft, applied, setColor, apply, reset } = useColors();
  const waiting = (area: Area) =>
    areaModes[area].flatMap((mode) => colorIds.filter((id) => draft[mode][id] !== applied[area][mode][id])).length;

  return (
    <>
      <AdminSection title={text.palette}>
        <Flex wrap align="center" gap="small" className="mb-4">
          <span className="text-sm text-muted-foreground">{text.applyTo}</span>
          {areas.map((area) => {
            const count = waiting(area);
            return (
              <Button key={area} icon={!count && <CheckOutlined />} disabled={!count} onClick={() => apply(area)}>
                {text.areas[area]}
                {count > 0 && ` (${count})`}
              </Button>
            );
          })}
          <Button type="text" onClick={reset} className="ms-auto">
            {text.reset}
          </Button>
        </Flex>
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
                <div key={id} className="col-span-full grid grid-cols-subgrid items-center border-t border-border py-2">
                  <div className="max-sm:col-span-full max-sm:mb-2">
                    <p className="font-mono">{id}</p>
                    <p className="text-tiny text-muted-foreground">{text.uses[id]}</p>
                  </div>
                  {modes.map((mode) => (
                    <ColorField
                      key={mode}
                      name={fill(text.pick, { name: id, mode: text.modes[mode] })}
                      color={draft[mode][id]}
                      onChange={(color) => setColor(mode, id, color)}
                    />
                  ))}
                </div>
              ))}
            </Fragment>
          ))}
        </div>
      </AdminSection>
      <AdminSection title={text.preview}>
        <SitePreview css={paletteCss(applied.public)} title={text.preview} />
      </AdminSection>
    </>
  );
}
