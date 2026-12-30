/** @type {import('tailwindcss').Config} */
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: v('paper'),
        surface: v('surface'),
        'surface-2': v('surface-2'),
        ink: { DEFAULT: v('ink'), soft: v('ink-soft'), mute: v('ink-mute') },
        line: v('line'),
        accent: { DEFAULT: v('accent'), dark: v('accent-dark'), soft: v('accent-soft') },
        sale: { DEFAULT: v('sale'), soft: v('sale-soft') },
        info: { DEFAULT: v('info'), soft: v('info-soft') },
        star: v('star'),
        photo: { DEFAULT: v('photo'), deep: v('photo-deep') },
        inverse: { DEFAULT: v('inverse'), ink: v('inverse-ink') },
        'solid-ink': v('solid-ink'),
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Instrument Serif', 'Georgia', 'serif'],
      },
      borderRadius: { card: '16px', field: '10px' },
      boxShadow: {
        card: '0 1px 2px rgba(0,0,0,.05)',
        lift: '0 18px 40px -22px rgba(0,0,0,.45)',
      },
      maxWidth: { page: '1240px' },
    },
  },
  plugins: [],
};
