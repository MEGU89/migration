/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#18212f",
        mist: "#f4f7fb",
        steel: "#5f7088",
        teal: "#0f766e",
        coral: "#d95f43",
        amber: "#b7791f"
      },
      boxShadow: {
        panel: "0 16px 40px rgba(24, 33, 47, 0.08)"
      }
    },
  },
  plugins: [],
};
