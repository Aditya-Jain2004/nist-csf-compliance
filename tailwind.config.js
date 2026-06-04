/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: '#FFFFFF',
          panel: '#FFFFFF',
          card: '#F7F8FA',
          border: '#E4E7EC',
          hover: '#F2F4F7',
        },
        brand: {
          success: '#16A34A',    // Success green
          warning: '#D97706',    // Warning amber
          critical: '#DC2626',   // Critical red
          action: '#2563EB',     // Primary Action blue
          primary: '#101828',    // Primary text
          secondary: '#667085',  // Secondary text
          muted: '#98A2B3',      // Muted text
        }
      },
      fontFamily: {
        sans: ['"Geist"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"Geist Mono"', 'monospace'],
      }
    },
  },
  plugins: [],
}
