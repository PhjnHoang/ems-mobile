/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#B5A65F",
        "primary-low": "rgba(181, 166, 95, 0.1)",
        dark: "#0A0A0A",
        "dark-card": "#18181B",
        "dark-border": "#27272A",
        "dark-lighter": "#1F1F23",
      },
    },
  },
  plugins: [],
};
