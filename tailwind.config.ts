import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        heading: ["var(--font-heading)", "Georgia", "Times New Roman", "serif"],
        body: [
          "var(--font-body)",
          "Avenir Next",
          "Avenir",
          "Segoe UI",
          "sans-serif",
        ],
        mono: ["JetBrains Mono", "Fira Code", "Courier New", "monospace"],
        sans: [
          "var(--font-body)",
          "Avenir Next",
          "Avenir",
          "Segoe UI",
          "sans-serif",
        ],
      },
      fontSize: {
        md: ["16px", { lineHeight: "24px" }],
        "5xl": ["40px", { lineHeight: "1.2", letterSpacing: "-0.025em" }],
        "7xl": ["56px", { lineHeight: "1", letterSpacing: "-0.05em" }],
      },
      boxShadow: {
        "card-md":
          "0 4px 16px rgba(15, 23, 42, 0.08), 0 2px 6px rgba(15, 23, 42, 0.05)",
        "card-lg":
          "0 8px 32px rgba(15, 23, 42, 0.10), 0 4px 12px rgba(15, 23, 42, 0.06)",
        "card-xl":
          "0 20px 60px rgba(15, 23, 42, 0.12), 0 8px 24px rgba(15, 23, 42, 0.07)",
        "glow-md": "0 0 24px rgba(45, 212, 191, 0.20)",
        "glow-lg": "0 0 40px rgba(45, 212, 191, 0.25)",
      },
    },
  },
  plugins: [],
};

export default config;
