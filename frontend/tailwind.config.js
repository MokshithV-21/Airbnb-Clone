
/** @type {import('tailwindcss').Config} */

export default {
  content: [
  './index.html',
  './src/**/*.{js,ts,jsx,tsx}'
],

  theme: {
    extend: {
      colors: {
        brand: '#FF5364',
        dark: '#172B4D',
        secondary: '#7B8494',
        background: '#FAF7F2',
        gold: '#C49A54',
        border: '#E8E5E0'
      }
    }
  },

  plugins: []
};
