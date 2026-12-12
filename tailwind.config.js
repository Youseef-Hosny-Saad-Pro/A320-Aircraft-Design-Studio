/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#CBE4F9",
          900: "#EDF2F7",
          850: "#E1E8F0",
          800: "#D4DEE9",
          750: "#C5D2DF",
          700: "#B5C4D4",
          600: "#9BB0C4",
          500: "#7F96AD",
        },
        aero: {
          950: "#0B2545",
          900: "#0F3460",
          800: "#16467D",
          700: "#1E5B9E",
        },
        gold: {
          DEFAULT: "#C8962E",
          bright: "#E8BC52",
          soft: "#FFF4D6",
          deep: "#8A6112",
        },
        line: { DEFAULT: "#B8C7D6", strong: "#8FA4BA" },
        fg: { DEFAULT: "#0F243D", muted: "#2D4A6B", faint: "#506B87" },
        accent: { DEFAULT: "#1D5FA8", dim: "#164780", glow: "#124685" },
        ok: { DEFAULT: "#15803D", bright: "#4ADE80" },
        warn: "#B45309",
        bad: "#B91C1C",
      },
      fontFamily: {
        sans: ["'IBM Plex Sans'", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["'IBM Plex Mono'", "ui-monospace", "SFMono-Regular", "monospace"],
      },
    },
  },
  plugins: [],
};
