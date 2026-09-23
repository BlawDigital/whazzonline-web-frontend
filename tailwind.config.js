export default {
    content: ["./index.html", "./src/**/*.{ts,tsx}"],
    theme: {
        extend: {
            colors: {
                brand: {
                    DEFAULT: "#20b15a",
                    dark: "#149447",
                    soft: "#eaf8ef",
                },
                ink: {
                    DEFAULT: "#1e1f1f",
                    muted: "#797d7b",
                    subtle: "#a2a6a4",
                },
                surface: {
                    DEFAULT: "#ffffff",
                    subtle: "#f7f7f7",
                    muted: "#f1f2f1",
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
};
