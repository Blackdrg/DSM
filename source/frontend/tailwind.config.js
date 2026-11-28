/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        dsm: {
          dark: "#0a0a0a",
          card: "#121212",
          cardHover: "#181818",
          border: "#262626",
          gold: "#D4AF37",
          goldLight: "#F3E5AB",
          goldDark: "#997A15",
          goldMuted: "rgba(212, 175, 55, 0.15)",
          textMuted: "#A3A3A3"
        }
      },
      boxShadow: {
        goldGlow: "0 0 25px -5px rgba(212, 175, 55, 0.3)",
        goldBorder: "0 0 0 1px rgba(212, 175, 55, 0.4)",
      }
    },
  },
  plugins: [],
};
