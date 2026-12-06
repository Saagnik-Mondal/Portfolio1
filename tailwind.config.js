/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // v12 is light. Colours are CSS variables so a `.dark` scope (the opening, the app
        // windows) can flip them: 'paper' is the page, 'ink' the text, 'amber' the accent.
        paper: 'rgb(var(--paper) / <alpha-value>)',
        ink: 'rgb(var(--ink) / <alpha-value>)',
        mute: 'rgb(var(--ink) / 0.55)',
        line: 'rgb(var(--ink) / 0.12)',
        amber: 'rgb(var(--amber) / <alpha-value>)',
        signal: '#FF4F00',
      },
      fontFamily: {
        sans: ['Geist', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'monospace'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
      },
      maxWidth: { page: '88rem' },
    },
  },
  plugins: [],
}
