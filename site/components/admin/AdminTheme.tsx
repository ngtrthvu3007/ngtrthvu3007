"use client";
import { ConfigProvider, type ThemeConfig } from "antd";
import type { ReactNode } from "react";

const ink = "var(--fuse-foreground)";
const muted = "var(--fuse-muted-foreground)";
const surface = "var(--fuse-surface)";
const line = "var(--fuse-border)";
const clear = "transparent";

const theme: ThemeConfig = {
  token: {
    colorText: ink,
    colorTextSecondary: muted,
    colorTextTertiary: muted,
    colorTextDescription: muted,
    colorTextPlaceholder: muted,
    colorBgContainer: surface,
    colorBgElevated: surface,
    colorBorder: "var(--fuse-input)",
    colorBorderSecondary: line,
    colorSplit: line,
    controlOutline: line,
    controlItemBgHover: line,
    controlItemBgActive: line,
    controlItemBgActiveHover: line,
  },
  components: {
    Typography: { colorLink: ink, colorLinkHover: ink, colorLinkActive: ink },
    Form: { labelColor: muted },
    Input: { paddingBlock: 6 },
    Select: { controlHeight: 38, multipleItemHeight: 28 },
    Card: { colorBgContainer: clear },
    Layout: { lightSiderBg: "var(--fuse-background)" },
    Menu: {
      itemBg: clear,
      itemColor: muted,
      itemHoverColor: ink,
      itemHoverBg: surface,
      itemActiveBg: surface,
      itemSelectedColor: ink,
      itemSelectedBg: surface,
      itemHeight: 36,
      itemMarginInline: 0,
    },
    Tabs: { itemColor: muted, itemHoverColor: ink, itemActiveColor: ink, itemSelectedColor: ink, inkBarColor: ink },
    Table: {
      headerBg: clear,
      headerColor: muted,
      headerSplitColor: clear,
      headerSortActiveBg: clear,
      headerSortHoverBg: clear,
      bodySortBg: clear,
      rowHoverBg: clear,
      cellPaddingBlock: 14,
      cellPaddingInline: 8,
    },
    Statistic: { titleFontSize: 13, contentFontSize: 28 },
    Descriptions: { labelColor: muted, itemPaddingBottom: 8 },
  },
};

export const AdminTheme = ({ children }: { children: ReactNode }) => (
  <ConfigProvider theme={theme}>{children}</ConfigProvider>
);
