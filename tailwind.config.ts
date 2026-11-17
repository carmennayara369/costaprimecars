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
        prime: {
          50: "#fff8ec",
          100: "#feedcb",
          200: "#fed794",
          300: "#fdba54",
          400: "#fb9821",
          500: "#f28b0c", // Brand Orange
          600: "#dc6804",
          700: "#b64b07",
          800: "#913a0c",
          900: "#76310d",
        },
        dark: {
          900: "#08090a",
          800: "#0f1114",
          700: "#181b20",
          600: "#22262d",
          500: "#313742",
        },
      },
    },
  },
  plugins: [],
};
export default config;
