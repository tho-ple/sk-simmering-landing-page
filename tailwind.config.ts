import type { Config } from "tailwindcss";

// "Kaffeehaus-Schach": cream paper, navy + orange from the knight logo, warm ink.
const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: "#f4ede1",
        card: "#fbf7ef",
        ink: "#1d1a16",
        navy: "#0f2a47",
        orange: { DEFAULT: "#e8892a", light: "#f2a04a" },
        rust: "#a5520c",
        muted: "#5a5148",
        line: "#c9bfae",
        "line-soft": "#e2d8c6",
        mist: "#cfd6df",
        wood: { light: "#f4ead8", dark: "#c99a63" },
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Didot", "Georgia", "serif"],
        sans: ["var(--font-sans)", "Helvetica Neue", "Arial", "sans-serif"],
      },
      boxShadow: {
        hard: "6px 6px 0 #0f2a47",
        "hard-ink": "6px 6px 0 #1d1a16",
        "hard-lg": "10px 10px 0 #0f2a47",
      },
      letterSpacing: {
        label: "0.1em",
      },
    },
  },
  plugins: [],
};

export default config;
