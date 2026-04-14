import type { Config } from "tailwindcss";

/**
 * Wienerberger brand tokens (approximate match to wienerberger.co.uk).
 *
 * Primary: the iconic Wienerberger brick red (~#BE1622).
 * Neutrals: near-black text and warm off-white surfaces.
 * Accent: warm terracotta/clay tones used for secondary highlights.
 *
 * Typography: Inter (Google Fonts) as a free substitute for
 * Wienerberger's in-house neo-grotesque sans.
 */
const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Core brand red
        wb: {
          50: "#fdecee",
          100: "#fad1d5",
          200: "#f3a0a8",
          300: "#ea6d7a",
          400: "#de3e50",
          500: "#be1622", // <- Wienerberger Red (primary)
          600: "#9c101c",
          700: "#770b15",
          800: "#51070e",
          900: "#2b0407",
        },
        // Near-black neutral
        ink: {
          50: "#f7f7f7",
          100: "#e8e8e8",
          200: "#cfcfcf",
          300: "#a8a8a8",
          400: "#767676",
          500: "#545454",
          600: "#3a3a3a",
          700: "#262626",
          800: "#171717",
          900: "#0a0a0a", // <- primary text
        },
        // Warm surfaces
        sand: {
          50: "#fbf8f4",
          100: "#f3ece1",
          200: "#e4d6bf",
          300: "#cfb591",
          400: "#b48e5e",
          500: "#93703f",
          600: "#73562e",
          700: "#533d20",
          800: "#342614",
          900: "#1a1308",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 1px 2px rgba(10,10,10,0.06), 0 4px 12px rgba(10,10,10,0.04)",
      },
    },
  },
  plugins: [],
};

export default config;
