/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        body: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 40px rgba(124, 92, 239, 0.18)',
        glass: '0 8px 32px rgba(2, 6, 23, 0.35)',
      },
      backdropBlur: {
        xs: '2px',
      },
      colors: {
        surface: {
          900: '#020617',
          800: '#0f172a',
          700: '#111827',
          100: '#f8fafc',
        },
        brand: {
          violet: '#7C5CEF',
          teal: '#2DD4BF',
        },
        state: {
          fresh: '#6EE7B7',
          warning: '#FBBF24',
          spoiling: '#FB923C',
          spoiled: '#F87171',
        },
      },
    },
  },
  plugins: [],
};
