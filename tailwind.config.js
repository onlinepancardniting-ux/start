/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          slate: '#0f172a',
          indigo: '#4f46e5'
        }
      }
    }
  },
  plugins: [],
}
