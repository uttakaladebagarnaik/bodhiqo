/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: '#05070B',
          900: '#080C14',
          850: '#0C121E',
          800: '#101726',
          750: '#151E30',
          700: '#1C273D',
        },
        cyanx: {
          300: '#67E8F9',
          400: '#22D3EE',
          500: '#00E5FF',
          600: '#06B6D4',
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
        cyanGlow: '0 0 24px -6px rgba(0, 229, 255, 0.35)',
        cyanSubtle: '0 0 0 1px rgba(34, 211, 238, 0.22), 0 8px 30px -12px rgba(0, 229, 255, 0.16)',
        panel: '0 10px 40px -20px rgba(0, 0, 0, 0.8)',
      },
    },
  },
  plugins: [],
};
