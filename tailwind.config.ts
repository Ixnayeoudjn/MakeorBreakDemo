import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        cyan: {
          primary: "#5DCAA5",
          dark: "#1D9E75",
          light: "#9FE1CB",
        },
        amber: {
          primary: "#EF9F27",
          dark: "#BA7517",
          light: "#FAC775",
        },
        coral: {
          primary: "#F0997B",
          dark: "#D85A30",
          light: "#F5C4B3",
        },
        workspace: "#1C1B18",
        terminal: "#2C2B27",
        "brand-neon": "#5DCAA5",
        "brand-green": "#5DCAA5",
        "panel-dark": "#121220",
        "bg-darkest": "#0C0D1B",
        "accent-blue": "#7B9CFF",
        "danger-red": "#FF4D4D",
        "warning-amber": "#FFB347",
      },
      fontFamily: {
        sans: ["var(--font-outfit)", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
