import { SendEmailCommand, SESv2Client } from "@aws-sdk/client-sesv2";
import { site } from "@/constants/site";
import { readContactMessage } from "@/lib/contact";
import { canReceiveMail } from "@/lib/mailDomain";
import { fill, messages } from "@/lib/messages";
import { defaultSettings, getSettings } from "@/lib/settings";

const ses = new SESv2Client({ maxAttempts: 2 });

export async function POST(request: Request) {
  const input = await request.json().catch(() => null);
  if (input?.website) return Response.json({ ok: true });

  const settings = await getSettings().catch(() => defaultSettings);
  const contact = readContactMessage(input, settings.contact);
  if (!contact) return Response.json({ ok: false }, { status: 400 });
  if (!(await canReceiveMail(contact.email))) return Response.json({ ok: false, field: "email" }, { status: 400 });

  const warning = fill(messages.contact.mailWarning, { site: site.name });

  try {
    await ses.send(
      new SendEmailCommand({
        FromEmailAddress: process.env.CONTACT_FROM ?? site.email,
        Destination: { ToAddresses: [site.email] },
        ReplyToAddresses: [contact.email],
        Content: {
          Simple: {
            Subject: { Data: `[${site.name}] ${contact.name}`, Charset: "UTF-8" },
            Body: {
              Text: { Data: `${warning}\n\n${contact.message}\n\n${contact.name}\n${contact.email}`, Charset: "UTF-8" },
            },
          },
        },
      }),
    );
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Contact email failed", error instanceof Error ? error.name : "unknown error");
    return Response.json({ ok: false }, { status: 502 });
  }
}
