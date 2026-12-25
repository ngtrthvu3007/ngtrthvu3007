import type { Config } from "tw-fuse";

export default {
  library: "antd",
  ssr: "next",
  defaultMode: "light",
  theme: {
    primary: "#55657a",
    colors: { success: "green", warning: "amber" },
    radius: 6,
    font: "var(--font-geist), system-ui, sans-serif",
    motion: { duration: 200, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    override: {
      light: {
        background: "#f7f6f3",
        surface: "#efeee9",
        foreground: "#161616",
        mutedForeground: "#63625e",
        border: "#e2e0da",
        input: "#888782",
        muted: "#e6e4de",
        // Tints of the surface: tw-fuse picks them for a white one, so here they were lighter than what they sit on
        primary: { subtle: "#e0e0de" },
        danger: { subtle: "#ead6d2" },
        success: { DEFAULT: "success.800", hover: "success.900", active: "success.950", subtle: "#d7e0d6" },
        warning: { DEFAULT: "warning.800", hover: "warning.900", active: "warning.950", subtle: "#e6dcd2" },
      },
      dark: { primary: { subtle: "#2c2c2d" } },
    },
  },
  extensions: {
    antd: {
      token: {
        fontSize: 16,
        fontWeightStrong: 500,
        colorPrimaryBgHover: "var(--fuse-primary-subtle)",
        colorInfoBgHover: "var(--fuse-primary-subtle)",
        colorErrorBgHover: "var(--fuse-danger-subtle)",
        colorErrorBgFilledHover: "var(--fuse-danger-subtle)",
        colorErrorBgActive: "var(--fuse-danger-subtle)",
        colorSuccessBgHover: "var(--fuse-success-subtle)",
        colorWarningBgHover: "var(--fuse-warning-subtle)",
      },
      components: {
        Typography: {
          lineHeight: 1.7,
          titleMarginTop: 0,
          titleMarginBottom: 0,
          colorLink: "var(--fuse-foreground)",
          colorLinkHover: "var(--fuse-foreground)",
          colorLinkActive: "var(--fuse-foreground)",
        },
        Form: {
          labelColor: "var(--fuse-muted-foreground)",
          labelFontSize: 13,
          itemMarginBottom: 0,
          verticalLabelPadding: "0 0 4px",
        },
        Input: { paddingBlock: 10, paddingInline: 12 },
      },
    },
  },
} satisfies Config;
