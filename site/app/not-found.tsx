import type { Metadata } from "next";
import { Button, Link, Result, Title } from "@/components/antd";
import { SiteShell } from "@/components/SiteShell";
import { messages } from "@/constants/messages";
import { site } from "@/constants/site";
import { getSiteData } from "@/lib/siteStore";

const { nav, notFound } = messages;

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getSiteData();

  return { title: `${notFound.title} · ${seo.site.name}` };
}

export default function NotFound() {
  return (
    <SiteShell hasContact={false}>
      <Result
        className="px-0 pt-[clamp(4rem,12vw,7rem)] pb-0"
        classNames={{
          icon: "mb-3 text-left",
          title: "text-left",
          subTitle: "mt-4 text-left text-base/[1.7]",
          extra: "mx-0 mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-left",
        }}
        icon={<p className="font-mono text-sm/[1.4] text-primary">404</p>}
        title={
          <Title className="text-[clamp(1.875rem,5.5vw,2.75rem)]/[1.12] font-medium tracking-[-0.035em]">
            {notFound.title}
          </Title>
        }
        subTitle={notFound.lead}
        extra={
          <>
            <Button type="primary" className="h-11 px-5" href="/">
              {notFound.home}
            </Button>
            <Link href={site.projects} className="inline-block py-2 hairline">
              {nav.projects}
            </Link>
            <Link href={site.writing} className="inline-block py-2 hairline">
              {nav.writing}
            </Link>
          </>
        }
      />
    </SiteShell>
  );
}
