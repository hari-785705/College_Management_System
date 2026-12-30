/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#050B1B',
          900: '#0B1B3B',
          800: '#10244D',
          700: '#17326A',
          600: '#1F4287',
        },
        brand: {
          purple: '#6D28D9',
          violet: '#7C3AED',
          blue: '#2563EB',
          sky: '#38BDF8',
          cyan: '#06B6D4',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glass: '0 8px 32px rgba(11, 27, 59, 0.14)',
        glow: '0 0 35px rgba(109, 40, 217, 0.25)',
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #0B1B3B 0%, #1F4287 45%, #6D28D9 100%)',
        'accent-gradient': 'linear-gradient(135deg, #2563EB 0%, #7C3AED 55%, #38BDF8 100%)',
      },
    },
  },
  plugins: [],
};
