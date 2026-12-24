"use client";
import { GithubOutlined } from "@ant-design/icons";
import { Alert, Button, Flex, Typography } from "antd";
import { adminMessages } from "@/lib/adminMessages";
import { Brand } from "../Brand";
import { ModeSwitch } from "./ModeSwitch";

const { login } = adminMessages;

export function LoginCard({ ready, error }: { ready: boolean; error?: string }) {
  return (
    <div className="column flex min-h-dvh flex-col">
      <Flex component="header" align="center" justify="space-between" className="pt-10 max-sm:pt-6">
        <a href="/" className="flex">
          <Brand />
        </a>
        <ModeSwitch />
      </Flex>
      <main className="my-auto py-16">
        <p className="font-mono text-sm/[1.4] text-muted-foreground">
          <span className="text-primary">ngtrthvu</span> ~ % login
        </p>
        <Typography.Title level={1} className="mt-5 text-name/[1.05] font-medium tracking-[-0.04em]">
          {login.title}
        </Typography.Title>
        <Typography.Paragraph type="secondary" className="mt-4 mb-0">
          {login.lead}
        </Typography.Paragraph>
        {!ready && <Alert type="warning" showIcon title={login.notReady} className="mt-6" />}
        {error && <Alert type="error" showIcon title={error} className="mt-6" />}
        <Flex wrap align="center" gap="middle" className="mt-8">
          <Button
            type="primary"
            disabled={!ready}
            href="/api/auth/login/"
            icon={<GithubOutlined />}
            className="h-11 px-5">
            {login.button}
          </Button>
          <Typography.Link
            href="/"
            className="inline-block py-2 font-mono text-tiny text-muted-foreground hover:text-foreground">
            {login.back}
          </Typography.Link>
        </Flex>
      </main>
    </div>
  );
}
