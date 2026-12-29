/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--bg-canvas)',
        surface: 'var(--bg-surface)',
        subtle: 'var(--bg-subtle)',
        ink: {
          DEFAULT: 'var(--text-primary)',
          muted: 'var(--text-secondary)',
        },
        leaf: {
          DEFAULT: 'var(--accent-green)',
          dark: 'var(--accent-green-dark)',
          soft: 'var(--accent-green-soft)',
        },
        turmeric: {
          DEFAULT: 'var(--accent-amber)',
          soft: 'var(--accent-amber-soft)',
        },
        alert: {
          DEFAULT: 'var(--accent-alert)',
          soft: 'var(--accent-alert-soft)',
        },
        hairline: 'var(--border)',
      },
      fontFamily: {
        display: ['Fraunces', 'Iowan Old Style', 'Georgia', 'Times New Roman', 'Noto Serif Devanagari', 'serif'],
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
        soft: '0 1px 2px rgba(31, 41, 55, 0.04), 0 8px 24px -18px rgba(31, 41, 55, 0.25)',
      },
      borderRadius: {
        '2xl': '1rem',
      },
    },
  },
  plugins: [],
};
