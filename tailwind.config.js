/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'vlsi-bg': '#f8f9fa',
        'vlsi-panel': '#ffffff',
        'vlsi-accent': '#0ea5e9', // Sky 500
        'vlsi-text': '#1e293b',
        'vlsi-grid': '#e2e8f0',
      }
    },
  },
  plugins: [],
}
