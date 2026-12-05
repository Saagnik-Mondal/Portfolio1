/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // v10 is dark: 'paper' is the page (near black), 'ink' the text (warm white)
        paper: '#0A0908',
        night: '#0E0D0C',
        card: '#131110',
        ink: '#F2EFE9',
        mute: 'rgba(242,239,233,0.55)',
        line: 'rgba(242,239,233,0.12)',
        amber: '#FF8A3D',
        // the one signal colour: attention, citations, the thing that matters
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
