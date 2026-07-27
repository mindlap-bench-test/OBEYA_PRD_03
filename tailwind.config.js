/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx}",
    "./src/components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        status: {
          online: "#10b981",
          offline: "#ef4444",
          on: "#3b82f6",
          off: "#9ca3af",
        },
        deviation: {
          high: "#dc2626",
          medium: "#f59e0b",
          low: "#fbbf24",
        },
      },
    },
  },
  plugins: [],
};
