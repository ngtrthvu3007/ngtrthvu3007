import type { Config } from "tw-fuse";

export default {
  library: "antd",
  ssr: "next",
  defaultMode: "light",
  theme: {
    primary: "#55657a",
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
      },
      dark: {
        background: "#161616",
        surface: "#201f1d",
        foreground: "#f7f6f3",
        mutedForeground: "#a8a69f",
        border: "#34332f",
        input: "#7d7b75",
      },
    },
  },
  extensions: {
    antd: {
      token: { fontSize: 16, fontWeightStrong: 500 },
      components: {
        Typography: {
          lineHeight: 1.7,
          titleMarginTop: 0,
          titleMarginBottom: 0,
          colorLink: "#161616",
          colorLinkHover: "#161616",
          colorLinkActive: "#161616",
        },
        Form: { labelColor: "#63625e", labelFontSize: 13, itemMarginBottom: 0, verticalLabelPadding: "0 0 4px" },
        Input: { paddingBlock: 10, paddingInline: 12 },
      },
    },
  },
} satisfies Config;
