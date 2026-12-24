"use client";
import { Button, Col, Descriptions, Empty, Flex, Form, Input, Popconfirm, Row, Select, Tabs } from "antd";
import { noteTags } from "@/constants/noteTags";
import { adminLimits } from "@/constants/adminLimits";
import { patterns } from "@/constants/patterns";
import { useNoteEditor } from "@/hooks/useNoteEditor";
import { adminMessages } from "@/lib/adminMessages";
import { renderBody } from "@/lib/markdown";
import type { Note } from "@/lib/notes";
import { maxSlugLength } from "@/lib/slug";
import { notePath } from "@/lib/site";
import { AdminHeading } from "./AdminHeading";
import { AdminSection } from "./AdminSection";
import { formClass } from "./formClass";
import { NoteStatus } from "./NoteStatus";
import { PictureUpload } from "./PictureUpload";

type NoteEditorProps = { note?: Note; canDelete?: boolean; others: { slug: string; title: string }[] };

const { common, notes: text } = adminMessages;
const required = { required: true, message: common.required };
const topics = Object.entries(noteTags).map(([value, label]) => ({ value, label }));

export function NoteEditor({ note, canDelete = false, others }: NoteEditorProps) {
  const { form, saved, saving, bodyRef, change, saveAs, remove, insertPicture } = useNoteEditor(note);
  const body = Form.useWatch("body", form) ?? "";
  const format = note?.format ?? "md";
  const published = saved.status === "published";

  return (
    <Form
      form={form}
      layout="vertical"
      requiredMark={false}
      className={formClass}
      disabled={saving}
      onValuesChange={change}
      initialValues={
        note
          ? { ...note, description: note.description === note.summary ? "" : note.description }
          : { tags: [], related: [], body: "" }
      }>
      <AdminHeading title={note ? text.edit : text.add}>
        {published && note && (
          <Button href={notePath(note.slug)} target="_blank">
            {common.open}
          </Button>
        )}
        {published ? (
          <Popconfirm title={text.unpublishAsk} okText={text.unpublish} onConfirm={() => saveAs("draft")}>
            <Button>{text.unpublish}</Button>
          </Popconfirm>
        ) : (
          <Button onClick={() => saveAs("draft")}>{text.saveDraft}</Button>
        )}
        <Button type="primary" loading={saving} onClick={() => saveAs("published")}>
          {published ? text.saveChanges : text.publish}
        </Button>
      </AdminHeading>

      <Row gutter={[{ xs: 16, lg: 48 }, 48]}>
        <Col xs={24} lg={16}>
          <Flex vertical gap="middle">
            <Form.Item name="title" label={text.heading} rules={[{ ...required, whitespace: true }]}>
              <Input maxLength={adminLimits.title} />
            </Form.Item>
            {!note && (
              <Form.Item
                name="slug"
                label={text.slug}
                extra={text.slugHelp}
                rules={[required, { pattern: patterns.slug, message: text.slugWrong }]}>
                <Input prefix="/writing/" suffix=".html" maxLength={maxSlugLength} />
              </Form.Item>
            )}
            <Form.Item name="summary" label={text.summary} rules={[{ ...required, whitespace: true }]}>
              <Input.TextArea autoSize={{ minRows: 2 }} maxLength={adminLimits.summary} showCount />
            </Form.Item>
            <Tabs
              tabBarExtraContent={<PictureUpload label={text.picture} onUploaded={insertPicture} />}
              items={[
                {
                  key: "write",
                  label: `${text.write} (${text.formats[format]})`,
                  forceRender: true,
                  children: (
                    <Form.Item name="body" rules={[{ ...required, whitespace: true }]}>
                      <Input.TextArea
                        ref={bodyRef}
                        aria-label={text.body}
                        autoSize={{ minRows: 20, maxRows: 40 }}
                        maxLength={adminLimits.body}
                        className="font-mono text-sm"
                      />
                    </Form.Item>
                  ),
                },
                {
                  key: "preview",
                  label: text.preview,
                  children: body.trim() ? (
                    <div
                      className="prose max-w-[40rem]"
                      dangerouslySetInnerHTML={{ __html: renderBody(body, format) }}
                    />
                  ) : (
                    <Empty description={text.empty} />
                  ),
                },
              ]}
            />
          </Flex>
        </Col>
        <Col xs={24} lg={8}>
          <AdminSection title={text.details}>
            <Flex vertical gap="middle">
              <Descriptions
                column={1}
                size="small"
                colon={false}
                classNames={{ label: "w-28 font-mono text-tiny", content: "text-sm wrap-anywhere" }}
                items={[
                  { key: "status", label: text.status, children: <NoteStatus status={saved.status} /> },
                  ...(note ? [{ key: "slug", label: text.slug, children: notePath(note.slug) }] : []),
                  ...(saved.date ? [{ key: "date", label: text.date, children: saved.date }] : []),
                  ...(saved.updated ? [{ key: "updated", label: text.updated, children: saved.updated }] : []),
                ]}
              />
              <Form.Item name="tags" label={text.topics} rules={[required]}>
                <Select mode="multiple" options={topics} />
              </Form.Item>
              <Form.Item name="related" label={text.related}>
                <Select
                  mode="multiple"
                  showSearch={{ optionFilterProp: "label" }}
                  options={others.map((other) => ({ value: other.slug, label: other.title }))}
                />
              </Form.Item>
              <Form.Item name="description" label={text.description} extra={text.descriptionHelp}>
                <Input.TextArea autoSize={{ minRows: 2 }} maxLength={adminLimits.summary} showCount />
              </Form.Item>
              {canDelete && (
                <Popconfirm
                  title={text.deleteAsk}
                  okText={text.delete}
                  okButtonProps={{ danger: true }}
                  onConfirm={remove}>
                  <Button danger>{text.delete}</Button>
                </Popconfirm>
              )}
            </Flex>
          </AdminSection>
        </Col>
      </Row>
    </Form>
  );
}
