/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '"Plus Jakarta Sans"',
          '"Noto Sans TC"',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'sans-serif',
        ],
      },
      colors: {
        obsidian: {
          950: '#060911',
          900: '#0B101D',
          850: '#101728',
          800: '#161F33',
        },
        gold: {
          200: '#FDE6A8',
          300: '#F7D275',
          400: '#EBB949',
          500: '#D4A033',
          600: '#B27E1B',
        },
      },
      boxShadow: {
        'ark-card': '0 20px 50px -20px rgba(0, 0, 0, 0.55), inset 0 1px 0 0 rgba(255, 255, 255, 0.06)',
        'ark-gold': '0 12px 32px -8px rgba(235, 185, 73, 0.32)',
        'ark-indigo': '0 12px 32px -8px rgba(99, 102, 241, 0.35)',
        'ark-emerald': '0 12px 32px -8px rgba(16, 185, 129, 0.32)',
        'soft': '0 8px 30px -12px rgba(15, 23, 42, 0.08)',
      },
      animation: {
        'fade-in': 'fadeIn 220ms ease-out',
        'slide-up': 'slideUp 240ms cubic-bezier(0.16, 1, 0.3, 1)',
        'pop': 'pop 280ms cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pop: {
          '0%': { opacity: '0', transform: 'scale(0.94)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
    },
  },
  plugins: [],
};
