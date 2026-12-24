import type { ContactRules } from "@/constants/contact";
import { patterns } from "@/constants/patterns";

export type ContactMessage = { name: string; email: string; message: string; website?: string };

export const isMockEmail = (email: string, { mockNames, mockDomains }: ContactRules) => {
  const [name, domain] = email.trim().toLowerCase().split("@");
  return Boolean(domain) && (mockNames.includes(name.split("+")[0]) || mockDomains.includes(domain));
};

export const hasTooManyLinks = (text: string, { limits }: ContactRules) =>
  (text.match(patterns.webLink)?.length ?? 0) > limits.links;

const clean = (value: unknown) => (typeof value === "string" ? value.trim() : "");

export function readContactMessage(input: unknown, rules: ContactRules): ContactMessage | null {
  if (!input || typeof input !== "object") return null;
  const { limits } = rules;
  const fields = input as Record<string, unknown>;
  const name = clean(fields.name).replace(patterns.whitespace, " ");
  const email = clean(fields.email);
  const message = clean(fields.message);
  const elapsed = Number(fields.elapsed);

  if (!name || name.length > limits.name) return null;
  if (email.length > limits.email || !patterns.email.test(email) || isMockEmail(email, rules)) return null;
  if (!message || message.length > limits.message || hasTooManyLinks(message, rules)) return null;
  if (!(elapsed >= limits.minimumMs)) return null;

  return { name, email, message };
}
