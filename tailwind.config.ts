import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.tsx", "./components/**/*.tsx"],
  theme: { extend: {
    colors: { obsidian: "rgb(var(--bg) / <alpha-value>)", gold: "rgb(var(--accent) / <alpha-value>)", ivory: "rgb(var(--fg) / <alpha-value>)" },
    fontFamily: { display: ["var(--display)", "serif"], sans: ["var(--body)", "sans-serif"], mono: ["var(--mono)", "monospace"] },
  } },
} satisfies Config;
