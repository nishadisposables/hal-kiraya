/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#F8FAF8",
        border: "#E2E8F0",
        text: "#1E293B",
        green: { bg: "#E8F5E9", border: "#66BB6A", text: "#1B5E20" },
        blue: { bg: "#E3F2FD", border: "#42A5F5", text: "#0D47A1" },
        red: { bg: "#FFEBEE", border: "#EF5350", text: "#B71C1C" },
        yellow: { bg: "#FFF8E1", border: "#FFCA28", text: "#7A4F01" },
        pink: { bg: "#FCE4EC", border: "#EC407A", text: "#880E4F" },
        purple: { bg: "#F3E5F5", border: "#AB47BC", text: "#4A148C" },
      },
    },
  },
  plugins: [],
}
