/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    screens: {
      sm: '640px',
      md: '768px', // Tablet
      lg: '1024px', // Desktop
      xl: '1280px',
      '2xl': '1536px',
      tv: '1920px', // Control Room / TV
    },
    // Sharp brutalist corners everywhere (--radius-base: 0px)
    borderRadius: { none: '0px', DEFAULT: '0px' },
    extend: {
      colors: {
        canvas: 'rgb(var(--rgb-canvas) / <alpha-value>)',
        surface: 'rgb(var(--rgb-surface) / <alpha-value>)',
        raised: 'rgb(var(--rgb-raised) / <alpha-value>)',
        ink: 'rgb(var(--rgb-ink) / <alpha-value>)',
        muted: 'rgb(var(--rgb-muted) / <alpha-value>)',
        hairline: 'var(--border-hairline)',
        accent: 'rgb(var(--rgb-accent) / <alpha-value>)',
        ok: 'rgb(var(--rgb-ok) / <alpha-value>)',
        warn: 'rgb(var(--rgb-warn) / <alpha-value>)',
        err: 'rgb(var(--rgb-err) / <alpha-value>)',
        'err-text': 'rgb(var(--rgb-err-text) / <alpha-value>)',
      },
      fontFamily: {
        display: ['Oswald', '"Arial Narrow"', 'sans-serif'],
        mono: ['"Space Mono"', 'ui-monospace', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      maxWidth: { '7xl': '80rem' },
    },
  },
  plugins: [],
};
