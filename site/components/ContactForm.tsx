"use client";
import { Button, Form, Input, Typography } from "antd";
import type { ReactNode } from "react";
import { contactLimits } from "@/constants/contact";
import { messages } from "@/constants/messages";
import { useContactForm } from "@/hooks";
import { hasTooManyLinks, isMockEmail } from "@/utils/contact";

const { contact } = messages;

async function checkEmail(_: unknown, value = "") {
  if (isMockEmail(value)) throw new Error(contact.emailMock);
}

async function checkMessage(_: unknown, value = "") {
  if (hasTooManyLinks(value)) throw new Error(contact.tooManyLinks);
}

export function ContactForm({ children }: { children: ReactNode }) {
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
        <Input autoComplete="name" maxLength={contactLimits.name} className="py-1.5" />
      </Form.Item>
      <Form.Item
        name="email"
        label={contact.email}
        validateFirst
        rules={[
          { required: true, validateTrigger: "onSubmit", message: contact.emailMissing },
          { type: "email", message: contact.emailInvalid },
          { validator: checkEmail },
        ]}>
        <Input type="email" autoComplete="email" maxLength={contactLimits.email} className="py-1.5" />
      </Form.Item>
      <Form.Item
        name="message"
        label={contact.message}
        className="col-span-full"
        rules={[
          { required: true, validateTrigger: "onSubmit", whitespace: true, message: contact.messageMissing },
          { validator: checkMessage },
        ]}>
        <Input.TextArea autoSize={{ minRows: 2, maxRows: 10 }} maxLength={contactLimits.message} className="py-1.5" />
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
      <p className="col-span-full text-tiny/[1.6] text-muted-foreground">{contact.privacy}</p>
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
