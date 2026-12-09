/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: '#F06427',
          'orange-hover': '#D9541C',
          'orange-light': '#FFF3ED',
          black: '#111111',
          charcoal: '#1E1E1E',
          gray: '#6B7280',
          'light-gray': '#F5F5F5',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 24px -4px rgba(17, 17, 17, 0.06), 0 1px 3px rgba(17, 17, 17, 0.04)',
        'card-hover': '0 14px 34px -8px rgba(17, 17, 17, 0.12), 0 2px 6px rgba(240, 100, 39, 0.08)',
      },
    },
  },
  plugins: [],
};
