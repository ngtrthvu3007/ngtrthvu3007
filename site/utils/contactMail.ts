import { originalPalette } from "@/constants/colors";
import { messages } from "@/constants/messages";
import { patterns } from "@/constants/patterns";
import { site } from "@/constants/site";
import type { ContactMessage } from "@/types/contact";
import { escapeHtml, fillText } from "./text";

const { contact: text } = messages;
const { light } = originalPalette;

const muted = light["muted-foreground"];
const fonts = "Geist,-apple-system,'Segoe UI',Helvetica,Arial,sans-serif";

// Mail programs know tables and styles on the element, not much more
function toHtml({ name, email, message }: ContactMessage, title: string, warning: string) {
  const address = escapeHtml(email);
  const reply = fillText(text.mailReply, { name });
  const { logo } = site;

  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;padding:0;background:${light.background}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${light.background}">
<tr><td align="center" style="padding:40px 20px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;font-family:${fonts};color:${light.foreground}">
<tr><td style="padding-bottom:28px;font-size:16px;font-weight:600">${logo.name}<span style="font-weight:400;color:${muted}">${logo.ending}</span></td></tr>
<tr><td style="font-size:24px;line-height:1.3;font-weight:600">${escapeHtml(title)}</td></tr>
<tr><td style="padding:6px 0 24px;font-size:15px"><a href="mailto:${address}" style="color:${light.primary}">${address}</a></td></tr>
<tr><td style="padding:20px 24px;background:${light.surface};border-radius:8px;font-size:16px;line-height:1.7;word-break:break-word">${escapeHtml(message).split(patterns.lineBreak).join("<br>")}</td></tr>
<tr><td style="padding:24px 0 32px"><a href="mailto:${address}?subject=${encodeURIComponent(`Re: ${site.name}`)}" style="display:inline-block;padding:11px 20px;background:${light.primary};border-radius:6px;font-size:15px;font-weight:500;color:${light["primary-foreground"]};text-decoration:none">${escapeHtml(reply)}</a></td></tr>
<tr><td style="padding-top:16px;border-top:1px solid ${light.border};font-size:13px;line-height:1.6;color:${muted}">${escapeHtml(warning)}</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

export function makeContactMail(contact: ContactMessage) {
  const { name, email, message } = contact;

  const title = fillText(text.mailTitle, { name });
  const warning = fillText(text.mailWarning, { site: site.name });

  return {
    subject: `[${site.name}] ${name}`,
    // For mail programs that show no HTML
    text: `${title}\n${email}\n\n${message}\n\n${warning}`,
    html: toHtml(contact, title, warning),
  };
}
