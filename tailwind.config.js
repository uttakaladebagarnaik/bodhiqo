/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: '#0B0E14',
          900: '#0F131B',
          850: '#131823',
          800: '#171E2B',
          750: '#1D2636',
          700: '#253044',
        },
        cyanx: {
          300: '#67E2FF',
          400: '#22D4FA',
          500: '#00D2FF',
          600: '#00A8CC',
        },
        goldx: {
          300: '#F0D78C',
          400: '#D9B85B',
          500: '#C49F3E',
        },
        neonblue: {
          400: '#60A5FA',
          500: '#3B82F6',
          600: '#2563EB',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        cyanGlow: '0 0 18px -8px rgba(0, 210, 255, 0.28)',
        cyanSubtle: '0 0 0 1px rgba(0, 210, 255, 0.2), 0 6px 24px -14px rgba(0, 210, 255, 0.14)',
        panel: '0 12px 36px -18px rgba(0, 0, 0, 0.72)',
      },
    },
  },
  plugins: [],
};
