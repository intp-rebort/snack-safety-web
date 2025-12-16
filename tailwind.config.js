/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#4CAF50', // 假设的主色调
        secondary: '#8BC34A',
        danger: '#F44336',
        warning: '#FF9800',
        info: '#2196F3',
      }
    },
  },
  plugins: [],
}
