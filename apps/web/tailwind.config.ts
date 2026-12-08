import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        vt: {
          canvas: "#FFFFFF",
          slate: "#F3F6F4",
          panel: "#F8FAF9",
          frame: "#D1DBD5",
          rail: "#065F46",
          flag: "#008751",
          emerald: "#059669",
          green: "#008751",
          hover: "#065F46",
          white: "#111827",
          black: "#FFFFFF",
          muted: "#374151",
          secondary: "#4B5563",
          focus: "#008751",
          amber: "#B45309",
          orange: "#C2410C",
          error: "#B91C1C",
          "pure-white": "#FFFFFF",
          ink: "#111827",
          "mint-tint": "#ECFDF5",
        },
      },
      fontFamily: {
        display: [
          "var(--font-display)",
          "var(--font-noto-sans)",
          "Impact",
          "Helvetica Neue",
          "sans-serif",
        ],
        sans: [
          "var(--font-sans)",
          "var(--font-noto-sans)",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "sans-serif",
        ],
        mono: [
          "var(--font-mono)",
          "var(--font-noto-mono)",
          "var(--font-noto-sans)",
          "Consolas",
          "Courier New",
          "monospace",
        ],
        serif: [
          "var(--font-serif)",
          "var(--font-noto-sans)",
          "Georgia",
          "serif",
        ],
      },
      borderRadius: {
        ledger: "2px",
        photo: "3px",
        nested: "4px",
        tile: "20px",
        feature: "24px",
        promo: "30px",
        pill: "40px",
      },
    },
  },
  plugins: [],
};

export default config;
