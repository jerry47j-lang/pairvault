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
        // Warm Architectural Light Gray & Deep Charcoal Palette (MUJI / Kinfolk Home Feel)
        mist: {
          50: '#FAF9F6',
          100: '#F2F2EE',
          200: '#E7E6E0',
          300: '#D6D4CC',
        },
        charcoal: {
          950: '#181A1E',
          900: '#22252A',
          800: '#2E3238',
          700: '#3E434B',
          600: '#595F69',
          500: '#767C87',
        },
        sage: {
          100: '#E8EFEA',
          500: '#5C7668',
          600: '#496154',
        },
        clay: {
          100: '#F3EAE6',
          500: '#A86D5B',
        },
      },
      boxShadow: {
        'home-card': '0 10px 30px -16px rgba(34, 37, 42, 0.10), 0 1px 2px rgba(34, 37, 42, 0.04)',
        'home-float': '0 18px 42px -16px rgba(34, 37, 42, 0.22)',
        'home-dark': '0 16px 36px -14px rgba(24, 26, 30, 0.45)',
      },
      animation: {
        'fade-in': 'fadeIn 220ms ease-out',
        'slide-up': 'slideUp 260ms cubic-bezier(0.16, 1, 0.3, 1)',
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
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
    },
  },
  plugins: [],
};
