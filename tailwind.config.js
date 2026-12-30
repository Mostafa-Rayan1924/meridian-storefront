/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F7F3EC',
        surface: '#FFFFFF',
        ink: { DEFAULT: '#171A1F', soft: '#4B5057', mute: '#7C817F' },
        line: '#E6DFD3',
        accent: { DEFAULT: '#1F6B54', dark: '#17513F', soft: '#E8F1EC' },
        sale: '#B4451F',
        star: '#D9A227',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Instrument Serif', 'Georgia', 'serif'],
      },
      borderRadius: { card: '16px', field: '10px' },
      boxShadow: {
        card: '0 1px 2px rgba(23,26,31,.05)',
        lift: '0 18px 40px -22px rgba(23,26,31,.35)',
      },
      maxWidth: { page: '1240px' },
    },
  },
  plugins: [],
};
