"use client";
import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import { Button, Flex, Form, Input } from "antd";
import { adminLimits } from "@/constants/adminLimits";
import { adminMessages } from "@/lib/adminMessages";
import { AdminSection } from "./AdminSection";

const { common, projects: text } = adminMessages;
const required = { required: true, whitespace: true, message: common.required };

export function StoryFields({ name, title }: { name: "intro" | "outro"; title: string }) {
  return (
    <AdminSection title={title}>
      <Flex vertical gap="middle">
        <Form.Item name={[name, "title"]} label={text.heading} rules={[required]}>
          <Input maxLength={adminLimits.line} />
        </Form.Item>
        <Form.List name={[name, "paragraphs"]}>
          {(fields, { add, remove }) => (
            <Form.Item label={text.paragraphs}>
              <Flex vertical gap="small">
                {fields.map((field) => (
                  <Flex key={field.key} gap="small" align="start">
                    <Form.Item name={field.name} rules={[required]} className="flex-1">
                      <Input.TextArea
                        autoSize={{ minRows: 2 }}
                        maxLength={adminLimits.paragraph}
                        aria-label={`${text.paragraphs} ${field.name + 1}`}
                      />
                    </Form.Item>
                    <Button icon={<DeleteOutlined />} aria-label={common.remove} onClick={() => remove(field.name)} />
                  </Flex>
                ))}
                <Button type="dashed" icon={<PlusOutlined />} onClick={() => add("")}>
                  {common.add}
                </Button>
              </Flex>
            </Form.Item>
          )}
        </Form.List>
      </Flex>
    </AdminSection>
  );
}
