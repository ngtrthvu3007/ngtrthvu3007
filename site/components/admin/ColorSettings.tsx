"use client";
import { CheckOutlined, CopyOutlined, WarningOutlined } from "@ant-design/icons";
import { Alert, Button, ColorPicker, Flex } from "antd";
import { adminMessages } from "@/constants/adminMessages";
import { colorGroups, colorIds, modes, sourceModes } from "@/constants/colors";
import type { Area, ColorId, Colors, Mode, Source } from "@/types/colors";
import { hardestToRead, paletteCss } from "@/utils/colors";
import { keysOf } from "@/utils/object";
import { fillText } from "@/utils/text";
import { AdminScreen } from "./AdminScreen";
import { AdminSection } from "./AdminSection";
import { useColors } from "./ColorsProvider";
import { CopyButton } from "./CopyButton";
import { SitePreview } from "./SitePreview";

const { colors: text } = adminMessages;

const areas: Area[] = ["public", "admin"];
const allSources: Source[] = ["public", "admin", "original"];
const groups = keysOf(colorGroups);

// Every colour of every mode
const swatches = modes.flatMap((mode) => colorIds.map((id) => ({ mode, id })));

function Contrast({ colors, id }: { colors: Colors; id: ColorId }) {
  const found = hardestToRead(colors, id);
  if (!found) return null;

  const { shown, on, least, low } = found;

  return (
    <p
      title={fillText(text.contrast, { ratio: shown, on, least })}
      className={`mt-1 font-mono text-tiny ${low ? "text-danger" : "text-muted-foreground"}`}>
      {low && <WarningOutlined className="me-1" />}
      {shown}:1
    </p>
  );
}

type ColorFieldProps = { name: string; color: string; onChange: (color: string) => void };

function ColorField({ name, color, onChange }: ColorFieldProps) {
  return (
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
        label={fillText(text.copy, { hex: color })}
        icon={<CopyOutlined />}
        copy={() => navigator.clipboard.writeText(color)}
      />
    </Flex>
  );
}

// One colour, in light and in dark
function ColorRow({ id }: { id: ColorId }) {
  const { draft, setColor } = useColors();

  return (
    <div className="col-span-full grid grid-cols-subgrid items-start border-t border-border py-2">
      <div className="max-sm:col-span-full max-sm:mb-2">
        <p className="font-mono">{id}</p>
        <p className="text-tiny text-muted-foreground">{text.uses[id]}</p>
      </div>
      {modes.map((mode) => (
        <div key={mode}>
          <ColorField
            name={fillText(text.pick, { name: id, mode: text.modes[mode] })}
            color={draft[mode][id]}
            onChange={(color) => setColor(mode, id, color)}
          />
          <Contrast colors={draft[mode]} id={id} />
        </div>
      ))}
    </div>
  );
}

function ColorGroup({ group }: { group: keyof typeof colorGroups }) {
  return (
    <>
      <h3 className="col-span-full pt-6 pb-2 font-medium">{text.groups[group]}</h3>
      {colorGroups[group].map((id) => (
        <ColorRow key={id} id={id} />
      ))}
    </>
  );
}

function HardColor({ mode, id }: { mode: Mode; id: ColorId }) {
  const { draft } = useColors();
  const found = hardestToRead(draft[mode], id);
  if (!found) return null;

  const { shown, on, least } = found;

  return <li>{fillText(text.lowItem, { name: id, mode: text.modes[mode], ratio: shown, on, least })}</li>;
}

export function ColorSettings() {
  const { draft, sources, apply, startFrom } = useColors();

  const countChanges = (source: Source) => {
    const compared = swatches.filter(({ mode }) => sourceModes[source].includes(mode));
    const changed = compared.filter(({ mode, id }) => draft[mode][id] !== sources[source][mode][id]);

    return changed.length;
  };

  const hardColors = swatches.filter(({ mode, id }) => hardestToRead(draft[mode], id)?.low);

  const showApplyButton = (area: Area) => {
    const count = countChanges(area);

    return (
      <Button key={area} icon={!count && <CheckOutlined />} disabled={!count} onClick={() => apply(area)}>
        {text.sources[area]}
        {count > 0 && ` (${count})`}
      </Button>
    );
  };

  return (
    <AdminScreen title={text.title} lead={text.lead} siteHref="/" saves>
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
              <ColorGroup key={group} group={group} />
            ))}
          </div>
        </AdminSection>
        <section
          aria-label={text.preview}
          className="flex flex-col gap-3 max-xl:order-first xl:sticky xl:top-28 xl:h-[calc(100dvh-8rem)]">
          <Flex wrap align="center" gap="small" role="group" aria-label={text.applyTo}>
            <span className="text-sm text-muted-foreground">{text.applyTo}</span>
            {areas.map(showApplyButton)}
          </Flex>
          <Flex wrap align="center" gap={4} role="group" aria-label={text.startFrom}>
            <span className="text-sm text-muted-foreground">{text.startFrom}</span>
            {allSources.map((source) => (
              <Button
                key={source}
                type="text"
                size="small"
                disabled={countChanges(source) === 0}
                onClick={() => startFrom(source)}>
                {text.sources[source]}
              </Button>
            ))}
          </Flex>
          {hardColors.length > 0 && (
            <Alert
              type="warning"
              showIcon
              title={fillText(text.low, { count: hardColors.length })}
              description={
                <ul className="max-h-32 overflow-y-auto text-tiny">
                  {hardColors.map(({ mode, id }) => (
                    <HardColor key={`${mode}-${id}`} mode={mode} id={id} />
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
    </AdminScreen>
  );
}
