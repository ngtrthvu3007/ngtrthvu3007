import { contactLimits, mockDomains, mockNames } from "@/constants/contact";
import { patterns } from "@/constants/patterns";

export type ContactMessage = { name: string; email: string; message: string; website?: string };

export const isMockEmail = (email: string) => {
  const [name, domain] = email.trim().toLowerCase().split("@");
  return Boolean(domain) && (mockNames.includes(name.split("+")[0]) || mockDomains.includes(domain));
};

export const hasTooManyLinks = (text: string) => (text.match(patterns.webLink)?.length ?? 0) > contactLimits.links;

const clean = (value: unknown) => (typeof value === "string" ? value.trim() : "");

export function readContactMessage(input: unknown): ContactMessage | null {
  if (!input || typeof input !== "object") return null;
  const fields = input as Record<string, unknown>;
  const name = clean(fields.name).replace(patterns.whitespace, " ");
  const email = clean(fields.email);
  const message = clean(fields.message);
  const elapsed = Number(fields.elapsed);

  if (!name || name.length > contactLimits.name) return null;
  if (email.length > contactLimits.email || !patterns.email.test(email) || isMockEmail(email)) return null;
  if (!message || message.length > contactLimits.message || hasTooManyLinks(message)) return null;
  if (!(elapsed >= contactLimits.minimumMs)) return null;

  return { name, email, message };
}
