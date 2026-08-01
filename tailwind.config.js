/** @type {import('tailwindcss').Config} */
export default {
    content: ["./index.html", "./src/**/*.{js,jsx}"],
    theme: {
        extend: {
            colors: {
                primary: {
                    50: "#f0f4ff",
                    500: "#4F46E5",
                    600: "#4338CA",
                    900: "#1e1b4b",
                },
                admin: "#6366F1",
                teacher: "#10B981",
                student: "#F59E0B",
            },
            fontFamily: {
                sans: ["'Plus Jakarta Sans'", "sans-serif"],
                display: ["'Clash Display'", "sans-serif"],
            },
            animation: {
                "float": "float 6s ease-in-out infinite",
                "pulse-slow": "pulse 4s ease-in-out infinite",
            },
            keyframes: {
                float: {
                    "0%, 100%": { transform: "translateY(0px)" },
                    "50%": { transform: "translateY(-20px)" },
                },
            },
        },
    },
    plugins: [],
};
