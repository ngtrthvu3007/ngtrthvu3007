"use client";
import {
  AppstoreOutlined,
  DashboardOutlined,
  ExportOutlined,
  FileTextOutlined,
  LogoutOutlined,
  MoonOutlined,
  PictureOutlined,
  SettingOutlined,
  SunOutlined,
} from "@ant-design/icons";
import { Alert, App, Flex, Layout, Menu } from "antd";
import { usePathname } from "next/navigation";
import { type ReactNode, startTransition, useState } from "react";
import { useModeSwitch } from "@/hooks/useModeSwitch";
import { signOut } from "@/lib/adminActions";
import { adminMessages } from "@/lib/adminMessages";
import { Brand } from "../Brand";

const { nav, storageOff } = adminMessages;

const home = "/admin/";
const pages = [
  { path: home, label: nav.overview, icon: <DashboardOutlined /> },
  { path: "/admin/notes/", label: nav.notes, icon: <FileTextOutlined /> },
  { path: "/admin/projects/", label: nav.projects, icon: <AppstoreOutlined /> },
  { path: "/admin/media/", label: nav.media, icon: <PictureOutlined /> },
  { path: "/admin/settings/", label: nav.settings, icon: <SettingOutlined /> },
];
const menuClass = "border-e-0 font-mono text-sm";

export function AdminShell({ storageReady, children }: { storageReady: boolean; children: ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const { dark, label, toggle } = useModeSwitch();
  const active = pages.findLast(({ path }) => pathname.startsWith(path) || `${pathname}/` === path)?.path ?? home;

  return (
    <App>
      <Layout hasSider className="min-h-dvh bg-background">
        <Layout.Sider
          theme="light"
          width={232}
          collapsedWidth={64}
          breakpoint="lg"
          trigger={null}
          collapsed={collapsed}
          onCollapse={setCollapsed}
          className="sticky top-0 h-dvh border-e border-border">
          <Flex vertical className={`h-full py-6 ${collapsed ? "px-2" : "px-4"}`}>
            <a
              href={home}
              aria-label={adminMessages.title}
              className={`mb-6 flex overflow-hidden ${collapsed ? "w-6 self-center" : "px-2"}`}>
              <Brand />
            </a>
            <Menu
              mode="inline"
              inlineIndent={8}
              aria-label={nav.label}
              selectedKeys={[active]}
              items={pages.map((page) => ({
                key: page.path,
                icon: page.icon,
                label: <a href={page.path}>{page.label}</a>,
              }))}
              className={`flex-1 ${menuClass}`}
            />
            <Menu
              mode="inline"
              inlineIndent={8}
              selectable={false}
              items={[
                { key: "mode", icon: dark ? <SunOutlined /> : <MoonOutlined />, label, onClick: toggle },
                {
                  key: "site",
                  icon: <ExportOutlined />,
                  label: (
                    <a href="/" target="_blank">
                      {nav.site}
                    </a>
                  ),
                },
                {
                  key: "signOut",
                  icon: <LogoutOutlined />,
                  label: nav.signOut,
                  onClick: () => startTransition(() => signOut()),
                },
              ]}
              className={`border-t border-border pt-3 ${menuClass}`}
            />
          </Flex>
        </Layout.Sider>
        <Layout.Content className="min-w-0">
          <div className="mx-auto max-w-5xl px-10 py-10 max-sm:px-4">
            {!storageReady && (
              <Alert type="warning" showIcon title={storageOff} className="mb-8 border-border bg-surface text-sm" />
            )}
            {children}
          </div>
        </Layout.Content>
      </Layout>
    </App>
  );
}
