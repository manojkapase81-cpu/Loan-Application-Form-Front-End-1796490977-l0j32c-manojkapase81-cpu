/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        lendswift: {
          primary: '#2563EB',      // Royal Blue
          primaryHover: '#1D4ED8', // Darker Hover Blue
          dark: '#0F172A',         // Deep Slate Navy
          muted: '#475569',        // Secondary Label Slate
          success: '#10B981',      // Emerald Green
          error: '#EF4444',        // Red
          background: '#F8FAFC',   // Soft Cool Off-White
          surface: '#FFFFFF',      // Pure Crisp White
          border: '#E2E8F0',       // Hairline Border
        }
      },
      boxShadow: {
        fintech: '0 20px 25px -5px rgba(15, 23, 42, 0.05), 0 8px 10px -6px rgba(15, 23, 42, 0.02)',
      }
    },
  },
  plugins: [],
}