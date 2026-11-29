/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gov: {
          bg: "#FFFFFF",
          subtle: "#F8FAFC",
          cardBg: "#FFFFFF",
          border: "#E2E8F0",
          borderLight: "#F1F5F9",
          blue: "#2563EB",         // Civic Royal Blue
          blueDark: "#1D4ED8",     // Deep Blue
          blueHover: "#1E40AF",
          blueLight: "#EFF6FF",    // Soft Blue Tint
          sky: "#0284C7",          // Sky Blue
          emerald: "#10B981",      // Good / Healthy
          amber: "#F59E0B",        // Fair / Needs Maintenance
          crimson: "#EF4444",      // Critical Gap
          slateDark: "#0F172A",
          slateMuted: "#64748B"
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      }
    },
  },
  plugins: [],
}
