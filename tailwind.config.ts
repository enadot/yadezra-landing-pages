import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: "#004090",
          "blue-dark": "#003070",
          "blue-light": "#e8f0fb",
          orange: "#f08000",
          "orange-dark": "#d97300",
        },
      },
      fontFamily: {
        sans: ["var(--font-heebo)", "Heebo", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
