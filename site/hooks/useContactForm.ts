import { Form } from "antd";
import { useEffect, useRef, useState } from "react";
import { messages } from "@/constants/messages";
import { site } from "@/constants/site";
import type { ContactMessage } from "@/types/contact";
import { fill } from "@/utils/text";

const { contact } = messages;

async function sendMessage(message: ContactMessage & { elapsed: number }): Promise<{ ok: boolean; field?: "email" }> {
  try {
    const response = await fetch("/api/contact/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(message),
    });
    return await response.json();
  } catch {
    return { ok: false };
  }
}

export function useContactForm() {
  const [form] = Form.useForm<ContactMessage>();
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);
  const statusRef = useRef<HTMLElement>(null);
  const openedAt = useRef(0);

  useEffect(() => {
    openedAt.current = Date.now();
  }, []);

  const submit = async (fields: ContactMessage) => {
    setSending(true);
    setStatus("");

    const { ok, field } = await sendMessage({ ...fields, elapsed: Date.now() - openedAt.current });
    setSending(false);

    if (field) {
      form.setFields([{ name: field, errors: [contact.emailUnreachable] }]);
      form.focusField(field);
      return;
    }

    if (ok) form.resetFields();
    setStatus(ok ? fill(contact.sent, { name: fields.name.trim() }) : fill(contact.failed, { email: site.email }));
    statusRef.current?.focus();
  };

  return { form, status, statusRef, sending, submit };
}
