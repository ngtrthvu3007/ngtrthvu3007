import { contactLimits, mockDomains, mockNames } from "@/constants/contact";
import { patterns } from "@/constants/patterns";
import type { ContactMessage } from "@/types/contact";
import { isRecord, isText } from "./check";

export function isMockEmail(email: string) {
  const address = email.trim().toLowerCase();

  return (
    mockNames.some((name) => address.startsWith(`${name}@`) || address.startsWith(`${name}+`)) ||
    mockDomains.some((domain) => address.endsWith(`@${domain}`))
  );
}

const isRealEmail = (email: string) => patterns.email.test(email) && !isMockEmail(email);

export function hasTooManyLinks(text: string) {
  const links = text.match(patterns.webLink) ?? [];

  return links.length > contactLimits.links;
}

// Empty for everything that cannot be used, so one check is enough
function textUpTo(limit: number, value: unknown) {
  const text = isText(value) ? value.trim() : "";

  return text.length <= limit ? text : "";
}

export function readContactMessage(input: unknown): ContactMessage | null {
  if (!isRecord(input)) return null;

  const name = textUpTo(contactLimits.name, input.name).replace(patterns.whitespace, " ");
  const email = textUpTo(contactLimits.email, input.email);
  const message = textUpTo(contactLimits.message, input.message);

  const tookTime = Number(input.elapsed) >= contactLimits.minimumMs;
  const isUsable = name && isRealEmail(email) && message && !hasTooManyLinks(message) && tookTime;

  return isUsable ? { name, email, message } : null;
}
