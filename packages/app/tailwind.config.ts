import type { Config } from "tailwindcss";

export default {
  content: [
    "./client/index.html",
    "./client/**/*.{ts,tsx}",
    "../core/client/**/*.{ts,tsx}",
    "../example-plugin/client/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {}
  },
  plugins: []
} satisfies Config;
