/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
    './hooks/**/*.{js,jsx,ts,tsx}',
    './lib/**/*.{js,jsx,ts,tsx}',
    './store/**/*.{js,jsx,ts,tsx}',
    './constants/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        'note-yellow': '#FFF176',
        'note-teal': '#CCFF90',
        'note-pink': '#F8BBD9',
        'note-purple': '#E1BEE7',
        'note-blue': '#BBDEFB',
        'note-red': '#FFCDD2',
        'note-orange': '#FFE0B2',
        'note-gray': '#CFD8DC',
      },
    },
  },
  darkMode: 'class',
};
