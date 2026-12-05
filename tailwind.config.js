/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        canvasBg: '#F8F9FA',
        canvasSurface: '#FFFFFF',
        canvasSubtle: '#F3F4F6',
        canvasBorder: '#E5E7EB',
        canvasBorderStrong: '#D1D5DB',
        inkPrimary: '#111827',
        inkSecondary: '#4B5563',
        inkMuted: '#6B7280',
        brandIndigo: '#4F46E5',
      },
    },
  },
  plugins: [],
};
