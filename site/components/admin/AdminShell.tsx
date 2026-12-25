"use client";
import {
  AppstoreOutlined,
  BgColorsOutlined,
  DatabaseOutlined,
  ExportOutlined,
  FileTextOutlined,
  HomeOutlined,
  LayoutOutlined,
  LogoutOutlined,
  MoonOutlined,
  PictureOutlined,
  SearchOutlined,
  SunOutlined,
} from "@ant-design/icons";
import { Alert, Layout, Menu } from "antd";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, startTransition, useState } from "react";
import { useTheme } from "tw-fuse/react";
import { signOut } from "@/lib/adminActions";
import { adminMessages } from "@/lib/adminMessages";
import { Brand } from "../Brand";
import { SidePanel } from "./SidePanel";

const { nav, skeleton } = adminMessages;

const home = "/admin/";
const screens = [
  { path: home, label: nav.home, icon: <HomeOutlined /> },
  { path: "/admin/projects/", label: nav.projects, icon: <AppstoreOutlined /> },
  { path: "/admin/notes/", label: nav.notes, icon: <FileTextOutlined /> },
  { path: "/admin/layout/", label: nav.layout, icon: <LayoutOutlined /> },
  { path: "/admin/master/", label: nav.master, icon: <DatabaseOutlined /> },
  { path: "/admin/images/", label: nav.images, icon: <PictureOutlined /> },
  { path: "/admin/colors/", label: nav.colors, icon: <BgColorsOutlined /> },
  { path: "/admin/seo/", label: nav.seo, icon: <SearchOutlined /> },
];
const menuClass = "border-e-0 bg-transparent font-mono text-sm";

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const { resolvedMode, setMode } = useTheme();
  const dark = resolvedMode === "dark";
  const active = screens.findLast(({ path }) => pathname.startsWith(path))?.path ?? home;

  return (
    <Layout hasSider className="min-h-dvh bg-background">
      <Layout.Sider
        theme="light"
        width={232}
        collapsedWidth={64}
        breakpoint="lg"
        trigger={null}
        collapsed={collapsed}
        onCollapse={setCollapsed}
        className="sticky top-0 h-dvh border-e border-border bg-background">
        <div className={`flex h-full flex-col py-6 ${collapsed ? "px-2" : "px-4"}`}>
          <Link
            href={home}
            aria-label={adminMessages.title}
            className={`mb-6 flex overflow-hidden ${collapsed ? "w-6 self-center" : "px-2"}`}>
            <Brand />
          </Link>
          <Menu
            mode="inline"
            aria-label={nav.label}
            selectedKeys={[active]}
            items={screens.map(({ path, label, icon }) => ({
              key: path,
              icon,
              label: <Link href={path}>{label}</Link>,
            }))}
            className={`flex-1 ${menuClass}`}
          />
          <Menu
            mode="inline"
            selectable={false}
            items={[
              {
                key: "mode",
                icon: dark ? <SunOutlined /> : <MoonOutlined />,
                label: dark ? nav.light : nav.dark,
                onClick: () => setMode(dark ? "light" : "dark"),
              },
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
        </div>
      </Layout.Sider>
      <Layout.Content className="min-w-0 transition-[padding] lg:in-[body:has(.ant-drawer-open)]:pe-104">
        <main className="mx-auto max-w-6xl px-10 py-10 max-sm:px-4">
          <Alert type="info" showIcon title={skeleton} className="mb-8 text-sm" />
          <SidePanel key={pathname}>{children}</SidePanel>
        </main>
      </Layout.Content>
    </Layout>
  );
}
