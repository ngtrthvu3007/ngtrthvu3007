import { Form } from "antd";
import { useEffect, useRef, useState } from "react";
import { messages } from "@/constants/messages";
import { site } from "@/constants/site";
import { clickNames } from "@/constants/visits";
import type { ContactMessage } from "@/types/contact";
import { fillText } from "@/utils/text";
import { countClick } from "@/utils/visitBrowser";

const { contact } = messages;

type Answer = { ok: boolean; field?: "email" };

async function sendMessage(message: ContactMessage, elapsed: number): Promise<Answer> {
  try {
    const response = await fetch("/api/contact/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...message, elapsed }),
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

    const elapsed = Date.now() - openedAt.current;
    const { ok, field } = await sendMessage(fields, elapsed);

    setSending(false);

    if (field) {
      form.setFields([{ name: field, errors: [contact.emailUnreachable] }]);
      form.focusField(field);
      return;
    }

    if (ok) {
      countClick(clickNames.sent);
      form.resetFields();
      setStatus(fillText(contact.sent, { name: fields.name.trim() }));
    } else {
      setStatus(fillText(contact.failed, { email: site.email }));
    }

    statusRef.current?.focus();
  };

  return { form, status, statusRef, sending, submit };
}
