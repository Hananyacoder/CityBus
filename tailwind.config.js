/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#13243a",
        brand: {
          50: "#eef6ff",
          100: "#dcecff",
          500: "#2475db",
          600: "#1764c0",
          700: "#124f9b",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 16px 48px rgba(27, 62, 105, 0.08)",
      },
    },
  },
  plugins: [],
};
