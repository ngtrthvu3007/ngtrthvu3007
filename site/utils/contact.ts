import { contactLimits, mockDomains, mockNames } from "@/constants/contact";
import { patterns } from "@/constants/patterns";
import type { ContactMessage } from "@/types/contact";
import { isRecord, isText } from "./check";

export const isMockEmail = (email: string) => {
  const [name = "", domain = ""] = email.trim().toLowerCase().split("@");
  const [mailbox = ""] = name.split("+");
  return domain !== "" && (mockNames.includes(mailbox) || mockDomains.includes(domain));
};

export const hasTooManyLinks = (text: string) => (text.match(patterns.webLink)?.length ?? 0) > contactLimits.links;

const clean = (value: unknown) => (isText(value) ? value.trim() : "");

export function readContactMessage(input: unknown): ContactMessage | null {
  if (!isRecord(input)) return null;
  const name = clean(input.name).replace(patterns.whitespace, " ");
  const email = clean(input.email);
  const message = clean(input.message);
  const elapsed = Number(input.elapsed);

  if (!name || name.length > contactLimits.name) return null;
  if (email.length > contactLimits.email || !patterns.email.test(email) || isMockEmail(email)) return null;
  if (!message || message.length > contactLimits.message || hasTooManyLinks(message)) return null;
  if (!(elapsed >= contactLimits.minimumMs)) return null;

  return { name, email, message };
}
