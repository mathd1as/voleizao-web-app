/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#1a1025',
          100: '#2d1b4e',
          200: '#4a2d7a',
          300: '#6b3fb0',
          400: '#9956F6',
          500: '#8234E9',
          600: '#6d1fd6',
          700: '#5b18b8',
          800: '#4a1299',
          900: '#3b0e7a',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
