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
    // PRD v1.1 — "S2 Instrument" geometry
    borderRadius: {
      none: '0px',
      sm: '8px',
      DEFAULT: '12px', // buttons, inner panels
      tile: '22px', // bento tiles
      full: '9999px', // pills, badges
    },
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
        display: ['"Sora Variable"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
        sans: ['"Inter Variable"', 'system-ui', 'sans-serif'],
        lcd: ['"DSEG7 Classic"', 'ui-monospace', 'monospace'],
      },
      maxWidth: { '7xl': '80rem' },
    },
  },
  plugins: [],
};
