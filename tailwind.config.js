/** @type {import('tailwindcss').Config} */
// Farben laufen über CSS-Variablen (src/index.css), damit „Elfenbein“ und `.on-stage` ohne doppelte Klassen auskommen.
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Fraunces"', '"Fraunces Ersatz"', 'Georgia', 'serif'],
        sans: ['"Inter"', '"Inter Ersatz"', 'Arial', 'sans-serif'],
      },
      colors: {
        ink: { DEFAULT: token('ink'), 800: token('ink-800'), 700: token('ink-700'), 600: token('ink-600') },
        cream: { DEFAULT: token('cream'), 50: '#F2EBDC', 100: '#DCCFB2' },
        gold: { DEFAULT: token('gold'), light: token('gold-light'), dark: '#8C6A2A' },
        ok: token('ok'),
        warn: token('warn'),
        // Feste Farben: gelten in beiden Ansichten
        night: '#151719',
        ivory: '#E9E1CE',
        brass: '#D6B975',
      },
      boxShadow: {
        premium: '0 24px 60px -24px rgba(4,7,10,0.58)',
        soft: '0 10px 30px -14px rgba(4,7,10,0.45)',
        bronze: '0 14px 34px -14px rgba(187,157,100,0.55)',
      },
      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg, #D6B975 0%, #B08A3E 100%)',
      },
      opacity: { 12: '0.12' },
      // Zwei Radien genügen: Felder und Bildflächen. Knöpfe sind immer voll gerundet.
      borderRadius: { field: '0.75rem', panel: '1.25rem' },
      transitionTimingFunction: {
        out: 'cubic-bezier(0.23, 1, 0.32, 1)',
        'in-out': 'cubic-bezier(0.77, 0, 0.175, 1)',
        drawer: 'cubic-bezier(0.32, 0.72, 0, 1)',
      },
      transitionDuration: { press: '140ms', ui: '220ms', panel: '420ms' },
    },
  },
  plugins: [],
}
