/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        saffron: { DEFAULT: '#E8560A', light: '#FF6B1A', pale: '#FFF3ED', hover: '#D14508' },
        brown:   { DEFAULT: '#3D1F0A', mid: '#7A4020', light: '#A0522D' },
        cream:   { DEFAULT: '#FDF8F3', dark: '#F5EDE0' },
        hgreen:  { DEFAULT: '#1A7A3A', pale: '#E8F5EC' },
        gold:    { DEFAULT: '#D4960A', pale: '#FEF8E7' },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans:  ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 2px 12px rgba(61,31,10,0.08)',
        'card-hover': '0 8px 32px rgba(61,31,10,0.14)',
        'modal': '0 24px 80px rgba(61,31,10,0.2)',
      },
      borderRadius: {
        'xl2': '1.5rem',
        'xl3': '2rem',
      },
    },
  },
  plugins: [],
};
