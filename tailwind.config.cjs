/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: '#FE8204',
          yellow: '#FADC3C',
          red: '#E43C2F',
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        'premium': '0 4px 20px rgba(0, 0, 0, 0.04)',
        'premium-hover': '0 8px 30px rgba(255, 130, 0, 0.08)',
      }
    },
  },
  plugins: [],
}
