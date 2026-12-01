import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { ink: '#111110', panel: '#1B1A18', violet: '#C4B9C9', blue: '#B6BCC0', cyan: '#B8C2C0', ice: '#F2F0EC', silver: '#B7B3AD' },
      fontFamily: { display: ['var(--font-display)', 'sans-serif'], sans: ['var(--font-body)', 'sans-serif'] },
      keyframes: { fadeUp: { '0%': { opacity: '0', transform: 'translateY(12px)' }, '100%': { opacity: '1', transform: 'none' } } },
      animation: { fadeUp: 'fadeUp .5s ease both' },
    },
  },
  plugins: [],
};
export default config;
