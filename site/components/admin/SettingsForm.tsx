"use client";
import { Button, Col, Flex, Form, InputNumber, Row, Select } from "antd";
import { contactRanges, settingRanges } from "@/constants/adminLimits";
import { useVersionedForm } from "@/hooks/useVersionedForm";
import { saveSettings } from "@/lib/adminActions";
import { adminMessages } from "@/lib/adminMessages";
import type { Settings } from "@/lib/settings";
import { AdminHeading } from "./AdminHeading";
import { AdminSection } from "./AdminSection";
import { formClass } from "./formClass";

const { common, settings: text } = adminMessages;

const counts = Object.keys(settingRanges) as (keyof typeof settingRanges)[];
const limits = Object.keys(contactRanges) as (keyof typeof contactRanges)[];
const lists = ["mockNames", "mockDomains"] as const;
const required = { required: true, message: common.required };

export function SettingsForm({ settings, version }: { settings: Settings; version: string | null }) {
  const { saving, submit, change } = useVersionedForm(version, saveSettings);

  return (
    <Form
      layout="vertical"
      requiredMark={false}
      className={formClass}
      disabled={saving}
      initialValues={settings}
      onValuesChange={change}
      onFinish={submit}>
      <AdminHeading title={text.title}>
        <Button type="primary" htmlType="submit" loading={saving}>
          {common.save}
        </Button>
      </AdminHeading>
      <Flex vertical gap={48}>
        <AdminSection title={text.counts}>
          <Row gutter={[16, 16]}>
            {counts.map((name) => (
              <Col key={name} xs={24} sm={8}>
                <Form.Item name={name} label={text[name]} rules={[required]}>
                  <InputNumber
                    min={settingRanges[name][0]}
                    max={settingRanges[name][1]}
                    precision={0}
                    className="w-full py-0.75"
                  />
                </Form.Item>
              </Col>
            ))}
          </Row>
        </AdminSection>
        <AdminSection title={text.contact}>
          <Row gutter={[16, 16]}>
            {limits.map((name) => (
              <Col key={name} xs={24} sm={8}>
                <Form.Item name={["contact", "limits", name]} label={text[name]} rules={[required]}>
                  <InputNumber
                    min={contactRanges[name][0]}
                    max={contactRanges[name][1]}
                    precision={0}
                    className="w-full py-0.75"
                  />
                </Form.Item>
              </Col>
            ))}
            {lists.map((name) => (
              <Col key={name} span={24}>
                <Form.Item name={["contact", name]} label={text[name]} extra={text.listHelp}>
                  <Select mode="tags" open={false} suffix={null} tokenSeparators={[",", " "]} />
                </Form.Item>
              </Col>
            ))}
          </Row>
        </AdminSection>
      </Flex>
    </Form>
  );
}
