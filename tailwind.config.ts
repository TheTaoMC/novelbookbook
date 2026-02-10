import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'pastel-pink': '#FFB6C1',
        'pastel-pink-light': '#FFE4E9',
        'pastel-pink-dark': '#E89DA6',
        'pastel-blue': '#AEC6CF',
        'pastel-blue-light': '#D4E5ED',
        'pastel-blue-dark': '#8BAFB9',
        'pastel-purple': '#B39EB5',
        'pastel-yellow': '#FDFD96',
        'pastel-green': '#77DD77',
        'pastel-orange': '#FFB347',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

export default config
