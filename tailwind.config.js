/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Nunito_400Regular', 'Nunito', 'sans-serif'],
        nunito: ['Nunito_400Regular', 'Nunito', 'sans-serif'],
        'nunito-medium': ['Nunito_500Medium', 'Nunito', 'sans-serif'],
        'nunito-semibold': ['Nunito_600SemiBold', 'Nunito', 'sans-serif'],
        'nunito-bold': ['Nunito_700Bold', 'Nunito', 'sans-serif'],
        'nunito-extrabold': ['Nunito_800ExtraBold', 'Nunito', 'sans-serif'],
      },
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
