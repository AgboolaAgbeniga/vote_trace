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
          canvas: "#131313",
          slate: "#2d2d2d",
          frame: "#313131",
          rail: "#0B6E45",
          flag: "#008751",
          emerald: "#19B368",
          green: "#2ED47A",
          hover: "#9CF5C8",
          white: "#ffffff",
          black: "#000000",
          muted: "#e9e9e9",
          secondary: "#949494",
          focus: "#1eaedb",
          amber: "#FFB020",
          orange: "#FF7A1A",
          error: "#FF6B5E",
        },
      },
      fontFamily: {
        display: [
          "var(--font-display)",
          "Impact",
          "Helvetica Neue",
          "sans-serif",
        ],
        sans: [
          "var(--font-sans)",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "sans-serif",
        ],
        mono: ["var(--font-mono)", "Consolas", "Courier New", "monospace"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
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
