export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: '#0f172a', // Deep Navy
        accent: '#10b981',  // Neon Green
        warn: '#f59e0b',    // Amber
        danger: '#ef4444',  // Red
      },
      fontFamily: { sans: ['Inter', 'sans-serif'] },
    },
  },
  plugins: [],
}
