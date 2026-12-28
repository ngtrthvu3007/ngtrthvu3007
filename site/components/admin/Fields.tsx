"use client";
import { Form, Input, Select, type SelectProps, Switch } from "antd";
import { useId } from "react";
import { patterns } from "@/constants/patterns";
import { useCatalogs } from "@/hooks/useCatalogs";
import type { Field, Item, Value } from "@/hooks/useItemList";
import { adminMessages } from "@/lib/adminMessages";
import { fileIn, type MasterKey } from "@/lib/masterData";
import { ToolIcon } from "../ToolIcon";
import { useDraft } from "./DraftProvider";
import { isSvg, SvgInput } from "./SvgInput";

const { list: text, master: masterText } = adminMessages;

const required = { required: true, whitespace: true, message: text.required };
const link = { pattern: patterns.link, message: text.linkWrong };
const extensions = [
  { required: true, type: "array" as const, message: text.required },
  {
    validator: (_: unknown, value: string[] = []) =>
      value.every((extension) => patterns.extension.test(extension))
        ? Promise.resolve()
        : Promise.reject(new Error(text.extensionsWrong)),
  },
];

const svg = {
  validator: (_: unknown, value = "") =>
    !value || isSvg(value) ? Promise.resolve() : Promise.reject(new Error(masterText.svgWrong)),
};
const notTaken = (taken: string[]) => ({
  validator: (_: unknown, value = "") =>
    taken.includes(value.trim()) ? Promise.reject(new Error(text.taken)) : Promise.resolve(),
});

const asExtension = (typed: string) => typed.trim().toLowerCase().replace(patterns.leadingDots, ".");

type ExtensionsInputProps = { value?: string[]; onChange?: (value: string[]) => void };

const ExtensionsInput = ({ value, onChange, ...control }: ExtensionsInputProps) => (
  <Select
    {...control}
    mode="tags"
    open={false}
    suffix={null}
    tokenSeparators={[",", " "]}
    placeholder={text.extensionsExample}
    value={value}
    onChange={(typed: string[]) => onChange?.([...new Set(typed.map(asExtension))])}
  />
);

type Chosen = string | string[];
type MasterSelectProps = {
  from: MasterKey;
  only?: string;
  multiple: boolean;
  placeholder?: string;
  value?: Chosen;
  onChange?: (value: Chosen) => void;
};

function MasterSelect({ from, only = "", multiple, placeholder, ...control }: MasterSelectProps) {
  const { master } = useDraft();
  const { items, catalog } = master[from];
  const { catalogOf, byCatalog } = useCatalogs();
  // One catalog at a time: after the first choice, the other catalogs are closed
  const chosen = items.filter(({ id }) => control.value?.includes(id)).map(catalogOf);
  const allowed = items.filter(({ detail = "" }) => detail.startsWith(only));
  const asOption = (item: Item) => ({
    value: item.id,
    label: item.label,
    disabled: catalog && chosen.length > 0 && !chosen.includes(catalogOf(item)),
  });
  const options: SelectProps["options"] = catalog
    ? byCatalog(allowed)
        .filter(({ items: found }) => found.length)
        .map(({ label, items: found }) => ({ label, options: found.map(asOption) }))
    : allowed.map(asOption);
  const renderItem = ({ value }: { value?: string | number }) => {
    const item = items.find(({ id }) => id === value);
    const file = item && fileIn(master, item);
    return (
      <span className="inline-flex items-center gap-2">
        {file && <ToolIcon src={file} />}
        {item?.label ?? text.deleted}
      </span>
    );
  };

  return (
    <Select<Chosen>
      {...control}
      allowClear={from === "icons" || from === "images" || Boolean(placeholder)}
      mode={multiple ? "multiple" : undefined}
      showSearch={{ optionFilterProp: "label" }}
      placeholder={placeholder ?? text.choose}
      options={options}
      optionRender={renderItem}
      labelRender={renderItem}
    />
  );
}

export const FieldItems = ({ fields }: { fields: Field[] }) =>
  fields.map((field) => {
    const hint = field.hint ?? (field.extensions && text.extensionsHint);
    const item = (
      <Form.Item
        key={field.name}
        name={field.name}
        label={field.label}
        extra={hint && <span className="block text-tiny/[1.5]">{hint}</span>}
        initialValue={field.value}
        valuePropName={field.toggle ? "checked" : undefined}
        rules={
          field.extensions
            ? extensions
            : [
                ...(field.required ? [required] : []),
                ...(field.link ? [link] : []),
                ...(field.svg ? [svg] : []),
                ...(field.taken ? [notTaken(field.taken)] : []),
              ]
        }>
        {field.from ? (
          <MasterSelect
            from={field.from}
            only={field.only}
            multiple={Array.isArray(field.value)}
            placeholder={field.placeholder}
          />
        ) : field.options ? (
          <Select
            options={field.options}
            mode={Array.isArray(field.value) ? "multiple" : undefined}
            showSearch={Array.isArray(field.value) && { optionFilterProp: "label" }}
          />
        ) : field.extensions ? (
          <ExtensionsInput />
        ) : field.svg ? (
          <SvgInput />
        ) : field.toggle ? (
          <Switch />
        ) : field.day ? (
          <Input type="date" className="w-48" />
        ) : (
          <Input.TextArea
            autoSize
            placeholder={field.placeholder}
            count={
              field.limit
                ? {
                    show: true,
                    max: field.limit,
                    // An empty field uses the text of its placeholder, so that is what counts
                    strategy: (typed) => (typed.trim() || field.placeholder || "").length,
                  }
                : undefined
            }
          />
        )}
      </Form.Item>
    );
    return field.when ? (
      <Form.Item key={field.name} noStyle shouldUpdate>
        {({ getFieldValue }) => field.when?.(getFieldValue) && item}
      </Form.Item>
    ) : (
      item
    );
  });

type FieldsProps = { fields: Field[]; onChange?: (values: Record<string, Value>) => void };

// The name keeps the ids of two forms on one screen apart. Without it a label can point into the other form.
export const Fields = ({ fields, onChange }: FieldsProps) => (
  <Form
    name={useId()}
    layout="vertical"
    component="div"
    onValuesChange={(changed) => onChange?.(changed)}
    className="flex flex-col gap-4">
    <FieldItems fields={fields} />
  </Form>
);
