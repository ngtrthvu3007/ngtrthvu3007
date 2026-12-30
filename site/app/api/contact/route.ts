import { SESv2Client, SendEmailCommand } from "@aws-sdk/client-sesv2";
import { site } from "@/constants/site";
import { canReceiveMail } from "@/lib/mailDomain";
import type { ContactMessage } from "@/types/contact";
import { isRecord } from "@/utils/check";
import { readContactMessage } from "@/utils/contact";
import { makeContactMail } from "@/utils/contactMail";

const ses = new SESv2Client({ maxAttempts: 2 });

function toMailText(data: string) {
  return { Data: data, Charset: "UTF-8" };
}

async function sendMail(contact: ContactMessage) {
  const { subject, text, html } = makeContactMail(contact);

  const command = new SendEmailCommand({
    FromEmailAddress: process.env.CONTACT_FROM ?? site.email,
    Destination: { ToAddresses: [site.email] },
    ReplyToAddresses: [contact.email],
    Content: {
      Simple: {
        Subject: toMailText(subject),
        Body: { Text: toMailText(text), Html: toMailText(html) },
      },
    },
  });

  await ses.send(command);
}

export async function POST(request: Request) {
  const input: unknown = await request.json().catch(() => null);

  // Only a robot fills in the hidden field
  if (isRecord(input) && input.website) return Response.json({ ok: true });

  const contact = readContactMessage(input);

  if (!contact) return Response.json({ ok: false }, { status: 400 });
  if (!(await canReceiveMail(contact.email))) return Response.json({ ok: false, field: "email" }, { status: 400 });

  try {
    await sendMail(contact);

    return Response.json({ ok: true });
  } catch (error) {
    console.error("Contact email failed", error instanceof Error ? error.name : "unknown error");

    return Response.json({ ok: false }, { status: 502 });
  }
}
