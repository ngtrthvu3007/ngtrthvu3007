"use client";
import { Form, type FormRule, Input, Select, Switch } from "antd";
import { useId } from "react";
import { adminMessages } from "@/constants/adminMessages";
import { patterns } from "@/constants/patterns";
import type { Field, Values } from "@/types/item";
import type { MasterKey } from "@/types/masterData";
import { findImageFile } from "@/utils/masterData";
import { ToolIcon } from "../ToolIcon";
import { useDraft } from "./DraftProvider";
import { isSvg, SvgInput } from "./SvgInput";
import { TopicSelect } from "./TopicSelect";

const { list: text, master: masterText } = adminMessages;

// An empty field is the business of the rule for required ones
function makeRule<Typed>(isRight: (value: Typed) => boolean, message: string) {
  return {
    validator: async (_: unknown, value?: Typed) => {
      if (value && !isRight(value)) throw new Error(message);
    },
  };
}

const requiredRule = { required: true, whitespace: true, message: text.required };
const linkRule = { pattern: patterns.link, message: text.linkWrong };
const addressRule = { pattern: patterns.projectName, message: text.addressWrong };
const svgRule = makeRule(isSvg, masterText.svgWrong);

const extensionRules = [
  { required: true, type: "array" as const, message: text.required },
  makeRule<string[]>(
    (extensions) => extensions.every((extension) => patterns.extension.test(extension)),
    text.extensionsWrong,
  ),
];

function rulesOf(field: Field): FormRule[] {
  if (field.extensions) return extensionRules;

  const rules: FormRule[] = [];
  const { taken } = field;

  if (field.required) rules.push(requiredRule);
  if (field.link) rules.push(linkRule);
  if (field.address) rules.push(addressRule);
  if (field.svg) rules.push(svgRule);
  if (taken) rules.push(makeRule<string>((name) => !taken.includes(name.trim()), text.taken));

  return rules;
}

function cleanExtension(typed: string) {
  return typed.trim().toLowerCase().replace(patterns.leadingDots, ".");
}

type ExtensionsInputProps = { value?: string[]; onChange?: (value: string[]) => void };

function ExtensionsInput({ value, onChange, ...control }: ExtensionsInputProps) {
  const change = (typed: string[]) => {
    const unique = new Set(typed.map(cleanExtension));

    onChange?.(Array.from(unique));
  };

  return (
    <Select
      {...control}
      mode="tags"
      open={false}
      suffix={null}
      tokenSeparators={[",", " "]}
      placeholder={text.extensionsExample}
      value={value}
      onChange={change}
    />
  );
}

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
  const { items } = master[from];
  const choices = items.filter(({ detail = "" }) => detail.startsWith(only));
  const options = choices.map(({ id, label }) => ({ value: id, label }));
  const canBeEmpty = from === "icons" || from === "images" || Boolean(placeholder);

  const showItem = ({ value }: { value?: string | number }) => {
    const item = items.find(({ id }) => id === value);
    const file = item && findImageFile(master, item);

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
      allowClear={canBeEmpty}
      mode={multiple ? "multiple" : undefined}
      showSearch={{ optionFilterProp: "label" }}
      placeholder={placeholder ?? text.choose}
      options={options}
      optionRender={showItem}
      labelRender={showItem}
    />
  );
}

function TextInput({ field, ...control }: { field: Field }) {
  // An empty field uses the text of its placeholder, so that is what counts
  const countLetters = (typed: string) => (typed.trim() || field.placeholder || "").length;
  const count = field.limit ? { show: true, max: field.limit, strategy: countLetters } : undefined;

  return <Input.TextArea {...control} autoSize placeholder={field.placeholder} count={count} />;
}

// The form hands the value and the id to the element it gets from here
function inputOf(field: Field) {
  const multiple = Array.isArray(field.value);

  if (field.from === "topics") return <TopicSelect />;
  if (field.from) {
    return (
      <MasterSelect from={field.from} only={field.only} multiple={multiple} placeholder={field.placeholder} />
    );
  }
  if (field.options) {
    return (
      <Select
        options={field.options}
        mode={multiple ? "multiple" : undefined}
        showSearch={multiple && { optionFilterProp: "label" }}
      />
    );
  }
  if (field.extensions) return <ExtensionsInput />;
  if (field.svg) return <SvgInput />;
  if (field.toggle) return <Switch />;
  if (field.day) return <Input type="date" className="w-48" />;

  return <TextInput field={field} />;
}

function FieldItem({ field }: { field: Field }) {
  const hint = field.hint ?? (field.extensions && text.extensionsHint);

  return (
    <Form.Item
      name={field.name}
      label={field.label}
      extra={hint && <span className="block text-tiny/[1.5]">{hint}</span>}
      initialValue={field.value}
      valuePropName={field.toggle ? "checked" : undefined}
      rules={rulesOf(field)}>
      {inputOf(field)}
    </Form.Item>
  );
}

export function FieldItems({ fields }: { fields: Field[] }) {
  return fields.map((field) => {
    const { name, when } = field;

    if (!when) {
      return <FieldItem key={name} field={field} />;
    }

    return (
      <Form.Item key={name} noStyle shouldUpdate>
        {({ getFieldValue }) => when(getFieldValue) && <FieldItem field={field} />}
      </Form.Item>
    );
  });
}

type FieldsProps = { fields: Field[]; onChange?: (values: Values) => void };

// The name keeps the ids of two forms on one screen apart. Without it a label can point into the other form.
export function Fields({ fields, onChange }: FieldsProps) {
  const name = useId();

  return (
    <Form
      name={name}
      layout="vertical"
      component="div"
      onValuesChange={(changed) => onChange?.(changed)}
      className="flex flex-col gap-4">
      <FieldItems fields={fields} />
    </Form>
  );
}
