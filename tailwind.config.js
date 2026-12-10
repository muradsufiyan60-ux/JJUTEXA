/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#0B1F3B',
          'navy-soft': '#132B4D',
          blue: '#3B8BFF',
          'blue-hover': '#2F74DB',
          'blue-light': '#EEF5FF',
          gold: '#D4A853',
          'gold-light': '#F8F1E2',
          ink: '#0F172A',
          slate: '#5B6B7F',
          mist: '#F6F8FB',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 8px 28px -8px rgba(11, 31, 59, 0.10), 0 2px 6px rgba(11, 31, 59, 0.04)',
        'card-hover': '0 20px 40px -10px rgba(11, 31, 59, 0.18), 0 4px 12px rgba(59, 139, 255, 0.10)',
        glow: '0 0 0 1px rgba(59,139,255,0.15), 0 12px 30px -10px rgba(59,139,255,0.35)',
      },
      backgroundImage: {
        'hero-radial': 'radial-gradient(ellipse 80% 60% at 70% 30%, rgba(59,139,255,0.22), transparent 60%), radial-gradient(ellipse 50% 50% at 20% 80%, rgba(212,168,83,0.12), transparent 60%)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'slide-in-left': {
          '0%': { opacity: '0', transform: 'translateX(-48px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'slide-in-right': {
          '0%': { opacity: '0', transform: 'translateX(48px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '0.5' },
          '50%': { opacity: '0.9' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.7s cubic-bezier(0.16,1,0.3,1) both',
        'fade-in': 'fade-in 0.6s ease-out both',
        'slide-in-left': 'slide-in-left 0.75s cubic-bezier(0.16,1,0.3,1) both',
        'slide-in-right': 'slide-in-right 0.75s cubic-bezier(0.16,1,0.3,1) both',
        float: 'float 7s ease-in-out infinite',
        'pulse-soft': 'pulse-soft 5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
