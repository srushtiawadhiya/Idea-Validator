/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',

  content: ['./index.html', './src/**/*.{js,jsx}'],

  theme: {
    extend: {
      colors: {
        ink: 'rgb(var(--color-ink) / <alpha-value>)',
        paper: 'rgb(var(--color-paper) / <alpha-value>)',
        'paper-dim': 'rgb(var(--color-paper-dim) / <alpha-value>)',
        ledger: 'rgb(var(--color-ledger) / <alpha-value>)',
        'ledger-light': 'rgb(var(--color-ledger-light) / <alpha-value>)',
        rust: 'rgb(var(--color-rust) / <alpha-value>)',
        'rust-light': 'rgb(var(--color-rust-light) / <alpha-value>)',
        signal: 'rgb(var(--color-signal) / <alpha-value>)',
        slate: 'rgb(var(--color-slate) / <alpha-value>)',
        hairline: 'rgb(var(--color-hairline) / <alpha-value>)',
      },

      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },

      boxShadow: {
        stamp: '0 1px 0 rgba(11,14,13,0.08)',
      },
    },
  },

  plugins: [],
};