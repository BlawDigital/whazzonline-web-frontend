import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#27AE60",
          dark: "#149447",
          soft: "#eaf8ef",
        },
        ink: {
          DEFAULT: "#1C1C1C",
          muted: "#545454CC",
          subtle: "#a2a6a4",
        },
        surface: {
          DEFAULT: "#ffffff",
          subtle: "#f7f7f7",
          muted: "#EAEAEA",
        },
      },
      fontFamily: {
        sans: ["Poppins", "sans-serif"],
      },
      borderRadius: {
        app: "13px",
        card: "14px",
        control: "10px",
      },
      boxShadow: {
        card: "0 18px 42px rgba(20, 24, 22, 0.08)",
        soft: "0 12px 30px rgba(20, 24, 22, 0.06)",
      },
      maxWidth: {
        app: "1440px",
      },
    },
  },
  plugins: [],
} satisfies Config;
