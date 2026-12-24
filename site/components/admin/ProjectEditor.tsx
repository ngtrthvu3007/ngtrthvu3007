"use client";
import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import { Button, Card, Col, Flex, Form, Image, Input, Row, Select } from "antd";
import { adminLimits } from "@/constants/adminLimits";
import { useVersionedForm } from "@/hooks/useVersionedForm";
import { saveProject } from "@/lib/adminActions";
import { adminMessages } from "@/lib/adminMessages";
import type { Project } from "@/lib/content";
import { projectPath } from "@/lib/site";
import { AdminHeading } from "./AdminHeading";
import { AdminSection } from "./AdminSection";
import { formClass } from "./formClass";
import { StoryFields } from "./StoryFields";

type ProjectEditorProps = { project: Project; version: string | null; tools: string[] };

const { common, projects: text } = adminMessages;
const required = { required: true, whitespace: true, message: common.required };
const stages = (["released", "building", "soon"] as const).map((value) => ({ value, label: text[value] }));
const kinds = ["app", "package", "tool", "infrastructure", "experiment"].map((value) => ({ value, label: value }));

export function ProjectEditor({ project, version, tools }: ProjectEditorProps) {
  const [form] = Form.useForm();
  const { saving, submit, change } = useVersionedForm(version, (fields, current) =>
    saveProject(project.name, fields, current),
  );

  return (
    <Form
      form={form}
      layout="vertical"
      requiredMark={false}
      className={formClass}
      disabled={saving}
      scrollToFirstError={{ focus: true, block: "center" }}
      initialValues={{ ...project, stage: project.stage ?? "released" }}
      onValuesChange={change}
      onFinish={() => submit(form.getFieldsValue(true))}>
      <AdminHeading title={project.name}>
        <Button href={projectPath(project.name)} target="_blank">
          {common.open}
        </Button>
        <Button type="primary" htmlType="submit" loading={saving}>
          {common.save}
        </Button>
      </AdminHeading>
      <Flex vertical gap={48}>
        <AdminSection title={text.basics}>
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12}>
              <Form.Item name="stage" label={text.stage}>
                <Select options={stages} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="kind" label={text.kind}>
                <Select options={kinds} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="tagline" label={text.tagline} rules={[required]}>
                <Input maxLength={adminLimits.projectTitle - project.name.length - 2} showCount />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="headline" label={text.headline} rules={[required]}>
                <Input maxLength={adminLimits.line} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="summary" label={text.summary} rules={[required]}>
                <Input.TextArea autoSize={{ minRows: 2 }} maxLength={adminLimits.line} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item
                name="description"
                label={text.description}
                rules={[required, { min: adminLimits.descriptionFrom }]}>
                <Input.TextArea autoSize={{ minRows: 2 }} maxLength={adminLimits.descriptionTo} showCount />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="stack" label={text.stack}>
                <Select mode="multiple" options={tools.map((tool) => ({ value: tool, label: tool }))} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="install" label={text.install}>
                <Input.TextArea autoSize maxLength={adminLimits.line} className="font-mono text-sm" />
              </Form.Item>
            </Col>
          </Row>
        </AdminSection>

        <AdminSection title={text.links}>
          <Form.List name="links">
            {(fields, { add, remove }) => (
              <Flex vertical gap="middle">
                {fields.map((field) => (
                  <Row key={field.key} gutter={[12, 12]} align="bottom">
                    <Col xs={24} sm={6}>
                      <Form.Item name={[field.name, "label"]} label={text.linkLabel} rules={[required]}>
                        <Input maxLength={adminLimits.line} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={9}>
                      <Form.Item
                        name={[field.name, "href"]}
                        label={text.linkAddress}
                        rules={[required, { type: "url" }]}>
                        <Input type="url" placeholder="https://" maxLength={adminLimits.line} />
                      </Form.Item>
                    </Col>
                    <Col xs={20} sm={7}>
                      <Form.Item name={[field.name, "action"]} label={text.linkAction}>
                        <Input maxLength={adminLimits.line} />
                      </Form.Item>
                    </Col>
                    <Col xs={4} sm={2}>
                      <Button icon={<DeleteOutlined />} aria-label={common.remove} onClick={() => remove(field.name)} />
                    </Col>
                  </Row>
                ))}
                <Button type="dashed" icon={<PlusOutlined />} onClick={() => add({})}>
                  {common.add}
                </Button>
              </Flex>
            )}
          </Form.List>
        </AdminSection>

        <StoryFields name="intro" title={text.intro} />

        <AdminSection title={text.features}>
          <Flex vertical gap="middle">
            <Form.Item name={["features", "title"]} label={text.heading} rules={[required]}>
              <Input maxLength={adminLimits.line} />
            </Form.Item>
            <Form.List name={["features", "items"]}>
              {(fields, { add, remove }) => (
                <>
                  {fields.map((field) => {
                    const image = form.getFieldValue(["features", "items", field.name, "image"]);
                    return (
                      <Card
                        key={field.key}
                        size="small"
                        title={`${field.name + 1}`}
                        extra={
                          <Button
                            type="text"
                            icon={<DeleteOutlined />}
                            aria-label={common.remove}
                            onClick={() => remove(field.name)}
                          />
                        }>
                        <Flex vertical gap="small">
                          {image && <Image src={image.src} alt={image.alt} width={200} />}
                          <Form.Item name={[field.name, "title"]} label={text.featureTitle} rules={[required]}>
                            <Input maxLength={adminLimits.line} />
                          </Form.Item>
                          <Form.Item name={[field.name, "text"]} label={text.featureText} rules={[required]}>
                            <Input.TextArea autoSize={{ minRows: 2 }} maxLength={adminLimits.paragraph} />
                          </Form.Item>
                        </Flex>
                      </Card>
                    );
                  })}
                  <Button type="dashed" icon={<PlusOutlined />} onClick={() => add({})}>
                    {common.add}
                  </Button>
                </>
              )}
            </Form.List>
          </Flex>
        </AdminSection>

        <StoryFields name="outro" title={text.outro} />
      </Flex>
    </Form>
  );
}
