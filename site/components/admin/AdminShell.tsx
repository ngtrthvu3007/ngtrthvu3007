"use client";
import {
  AppstoreOutlined,
  BarChartOutlined,
  BgColorsOutlined,
  DatabaseOutlined,
  ExportOutlined,
  FileTextOutlined,
  GiftOutlined,
  GlobalOutlined,
  LayoutOutlined,
  LogoutOutlined,
  MoonOutlined,
  NotificationOutlined,
  PictureOutlined,
  SearchOutlined,
  SunOutlined,
} from "@ant-design/icons";
import { Layout, Menu } from "antd";
import { usePathname } from "next/navigation";
import { type ReactNode, startTransition, useState } from "react";
import { useTheme } from "tw-fuse/react";
import { adminMessages } from "@/constants/adminMessages";
import { adminPath } from "@/constants/adminPath";
import { useDarkIcons } from "@/hooks/admin";
import { signOut } from "@/lib/adminActions";
import { screenId } from "@/utils/browser";
import { AdminLink } from "./AdminLink";
import { SidePanel } from "./SidePanel";
import { SiteBrand } from "./SiteBrand";

const { nav } = adminMessages;

const screens = [
  { path: adminPath, label: nav.pages, icon: <GlobalOutlined /> },
  { path: `${adminPath}projects/`, label: nav.projects, icon: <AppstoreOutlined /> },
  { path: `${adminPath}announcements/`, label: nav.announcements, icon: <NotificationOutlined /> },
  { path: `${adminPath}notes/`, label: nav.notes, icon: <FileTextOutlined /> },
  { path: `${adminPath}layout/`, label: nav.layout, icon: <LayoutOutlined /> },
  { path: `${adminPath}master/`, label: nav.master, icon: <DatabaseOutlined /> },
  { path: `${adminPath}images/`, label: nav.images, icon: <PictureOutlined /> },
  { path: `${adminPath}colors/`, label: nav.colors, icon: <BgColorsOutlined /> },
  { path: `${adminPath}seasons/`, label: nav.seasons, icon: <GiftOutlined /> },
  { path: `${adminPath}seo/`, label: nav.seo, icon: <SearchOutlined /> },
  { path: `${adminPath}stats/`, label: nav.stats, icon: <BarChartOutlined /> },
];
const menuClass = "border-e-0 bg-transparent font-mono text-sm";

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const { resolvedMode, setMode } = useTheme();
  const markDarkIcon = useDarkIcons();
  const dark = resolvedMode === "dark";
  const active = screens.findLast(({ path }) => pathname.startsWith(path))?.path ?? adminPath;

  return (
    <Layout hasSider onLoadCapture={markDarkIcon} className="min-h-dvh bg-background">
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
          <AdminLink
            href={adminPath}
            aria-label={adminMessages.title}
            className={`mb-6 flex overflow-hidden ${collapsed ? "w-6 self-center" : "px-2"}`}>
            <SiteBrand />
          </AdminLink>
          <Menu
            mode="inline"
            aria-label={nav.label}
            selectedKeys={[active]}
            items={screens.map(({ path, label, icon }) => ({
              key: path,
              icon,
              label: <AdminLink href={path}>{label}</AdminLink>,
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
                  <a href="/" target="_blank" rel="noopener">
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
      <Layout.Content
        id={screenId}
        tabIndex={-1}
        className="min-w-0 outline-none transition-[padding] lg:in-[body:has(.ant-drawer-open)]:pe-104">
        <div className="mx-auto max-w-6xl px-10 py-10 max-sm:px-4">
          <SidePanel key={pathname}>{children}</SidePanel>
        </div>
      </Layout.Content>
    </Layout>
  );
}
