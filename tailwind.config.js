/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        jade: {
          DEFAULT: '#0F1F17',
          light: '#1a2f24',
          dark: '#0a1610',
        },
        rose: {
          DEFAULT: '#AA3737',
          light: '#D17070',
          muted: '#F0B5B5',
          pale: '#fdf2f2',
        },
        cream: '#faf9f7',
        'warm-gray': '#f5f3f0',
        'soft-gray': '#e8e6e3',
      },
      fontFamily: {
        display: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        'xl': '0.75rem',
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      boxShadow: {
        'soft': '0 2px 8px rgba(15, 31, 23, 0.08)',
        'medium': '0 4px 16px rgba(15, 31, 23, 0.12)',
        'large': '0 8px 32px rgba(15, 31, 23, 0.16)',
      },
    },
  },
  plugins: [],
}

