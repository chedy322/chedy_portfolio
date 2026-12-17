/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: {
          DEFAULT: '#080B10',
          surface: '#0C1017',
          elevated: '#10151E',
        },
        bone: {
          DEFAULT: '#EDEAE4',
          pure: '#F5F3EE',
        },
        slate: {
          muted: '#8E96A4',
          dim: '#5C6472',
        },
        pteal: {
          DEFAULT: '#689CA0',
          dim: '#4E787B',
        },
        ochre: {
          DEFAULT: '#CFA05B',
          dim: '#A88046',
        },
      },
      fontFamily: {
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['"Inter Variable"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
};
