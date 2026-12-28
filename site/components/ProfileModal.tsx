"use client";
import { Modal, QRCode, Typography } from "antd";
import { portraitImage } from "@/constants/images";
import { messages } from "@/constants/messages";
import { site } from "@/constants/site";

const { intro, nav, profile: text } = messages;

const links = [
  { label: text.email, href: `mailto:${site.email}` },
  { label: site.phoneLabel, href: `tel:${site.phone}` },
  { label: nav.linkedin, href: site.linkedin },
];

export function ProfileModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal
      open={open}
      onCancel={onClose}
      title={text.title}
      footer={null}
      centered
      width={340}
      wrapProps={{ "data-lenis-prevent": true }}>
      <div className="flex flex-col items-center gap-6 pt-3">
        <img
          src={portraitImage}
          width="112"
          height="112"
          alt={intro.portraitAlt}
          className="size-28 rounded-full object-cover"
        />
        <div role="img" aria-label={text.qrLabel}>
          <QRCode type="svg" value={`tel:${site.phone}`} size={128} bordered={false} />
        </div>
        <div className="text-center">
          <p className="text-sm/[1.6] text-muted-foreground">{text.scan}</p>
          <ul className="mt-2 flex justify-center gap-5">
            {links.map((link) => (
              <li key={link.label}>
                <Typography.Link
                  href={link.href}
                  target={link.href.startsWith("https") ? "_blank" : undefined}
                  rel="noopener"
                  className="text-sm hairline">
                  {link.label}
                </Typography.Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Modal>
  );
}
