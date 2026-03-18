import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

const config: Config = {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
    extend: {
      colors: {
        "why-cream": "#fff6e7",
        "brand-yellow": "#f4c430",
        "brand-amber-soft": "rgba(182, 120, 0, 0.5)",
      },
      fontSize: {
        '10xl': ['8rem', { lineHeight: '1' }],
        '11xl': ['9rem', { lineHeight: '1' }],
        '12xl': ['10rem', { lineHeight: '1' }],
        '13xl': ['11rem', { lineHeight: '1' }],
        '14xl': ['12rem', { lineHeight: '1' }],
        '15xl': ['13rem', { lineHeight: '1' }],
        '16xl': ['14rem', { lineHeight: '1' }],
      },
    },
  },
  plugins: [animate],
};

export default config;
