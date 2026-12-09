/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        ink: "rgb(var(--ink-rgb) / <alpha-value>)",
        panel: "var(--panel)",
        line: "var(--line)",
        acid: "rgb(var(--acid-rgb) / <alpha-value>)",
        amber: "rgb(var(--amber-rgb) / <alpha-value>)",
        mute: "rgb(var(--muted-rgb) / <alpha-value>)",
        danger: "rgb(var(--danger-rgb) / <alpha-value>)",
        ok: "rgb(var(--ok-rgb) / <alpha-value>)",
      },
      fontFamily: {
        mono: ['"IBM Plex Mono"', '"JetBrains Mono"', "ui-monospace", "monospace"],
        sans: ['"IBM Plex Sans"', '"Segoe UI"', "sans-serif"],
      },
    },
  },
  plugins: [],
};