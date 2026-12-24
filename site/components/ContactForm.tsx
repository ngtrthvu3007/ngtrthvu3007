"use client";
import { Button, Form, Input, Typography } from "antd";
import type { ReactNode } from "react";
import { useContactForm } from "@/hooks/useContactForm";
import type { ContactRules } from "@/constants/contact";
import { hasTooManyLinks, isMockEmail } from "@/lib/contact";
import { messages } from "@/lib/messages";

const { contact } = messages;

export function ContactForm({ rules, children }: { rules: ContactRules; children: ReactNode }) {
  const { form, status, statusRef, sending, submit } = useContactForm();

  return (
    <Form
      form={form}
      layout="vertical"
      requiredMark={false}
      noValidate
      validateTrigger="onBlur"
      scrollToFirstError={{ focus: true, block: "center" }}
      onFinish={submit}
      className="rise-in-view mt-5 grid grid-cols-2 gap-x-4 gap-y-2 [&_label]:font-mono max-sm:grid-cols-1">
      <Form.Item
        name="name"
        label={contact.name}
        rules={[{ required: true, validateTrigger: "onSubmit", whitespace: true, message: contact.nameMissing }]}>
        <Input autoComplete="name" maxLength={rules.limits.name} className="py-1.5" />
      </Form.Item>
      <Form.Item
        name="email"
        label={contact.email}
        rules={[
          { required: true, validateTrigger: "onSubmit", message: contact.emailMissing },
          { type: "email", message: contact.emailInvalid },
          {
            validator: (_, value = "") =>
              isMockEmail(value, rules) ? Promise.reject(new Error(contact.emailMock)) : Promise.resolve(),
          },
        ]}>
        <Input type="email" autoComplete="email" maxLength={rules.limits.email} className="py-1.5" />
      </Form.Item>
      <Form.Item
        name="message"
        label={contact.message}
        className="col-span-full"
        rules={[
          { required: true, validateTrigger: "onSubmit", whitespace: true, message: contact.messageMissing },
          {
            validator: (_, value = "") =>
              hasTooManyLinks(value, rules) ? Promise.reject(new Error(contact.tooManyLinks)) : Promise.resolve(),
          },
        ]}>
        <Input.TextArea autoSize={{ minRows: 2, maxRows: 10 }} maxLength={rules.limits.message} className="py-1.5" />
      </Form.Item>
      <div className="absolute left-[-100vw] size-px overflow-hidden" aria-hidden="true">
        <Form.Item name="website" label={contact.trap}>
          <Input tabIndex={-1} autoComplete="off" />
        </Form.Item>
      </div>
      <div className="col-span-full flex flex-wrap items-center justify-between gap-x-6">
        <Button
          type="link"
          htmlType="submit"
          loading={sending}
          icon="→"
          iconPlacement="end"
          className="h-11 p-0 font-sans font-medium text-foreground hover:text-foreground">
          <span className="hairline hairline-slate">{contact.send}</span>
        </Button>
        {children}
      </div>
      <Typography.Text
        ref={statusRef}
        role="status"
        tabIndex={-1}
        className="col-span-full font-sans text-sm outline-none">
        {status}
      </Typography.Text>
    </Form>
  );
}
