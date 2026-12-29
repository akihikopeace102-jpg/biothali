/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#FFFFFF',
        surface: '#FFFFFF',
        subtle: '#F5F5F7',
        ink: {
          DEFAULT: '#1D1D1F',
          muted: '#6E6E73',
        },
        leaf: {
          DEFAULT: '#1B6B4F',
          dark: '#14523D',
          soft: '#E8F2EE',
        },
        turmeric: {
          DEFAULT: '#B45309',
          soft: '#FBF1E5',
        },
        alert: {
          DEFAULT: '#B91C1C',
          soft: '#FBEAEA',
        },
        hairline: 'rgba(0,0,0,0.08)',
      },
      fontFamily: {
        display: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'Noto Sans',
          'Noto Sans Devanagari',
          'sans-serif',
        ],
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'Noto Sans',
          'Noto Sans Devanagari',
          'sans-serif',
        ],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(0, 0, 0, 0.04), 0 10px 30px -22px rgba(0, 0, 0, 0.28)',
        lift: '0 2px 6px rgba(0, 0, 0, 0.04), 0 18px 40px -24px rgba(0, 0, 0, 0.3)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
    },
  },
  plugins: [],
};
