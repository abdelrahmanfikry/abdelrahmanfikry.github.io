// One scale for everything. The defaults are replaced, not extended, so a class
// outside these scales does not exist and cannot slip into the markup.
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    // 8px spacing scale: every margin, padding, gap, inset and box size.
    spacing: {
      0: '0', px: '1px',
      1: '8px', 2: '16px', 3: '24px', 4: '32px', 5: '40px', 6: '48px', 7: '56px',
      8: '64px', 10: '80px', 12: '96px', 14: '112px', 16: '128px', 32: '256px', 40: '320px'
    },
    // Radius scale: small chips, controls, cards, pills.
    borderRadius: { none: '0', sm: '4px', DEFAULT: '8px', lg: '16px', xl: '24px', '2xl': '32px', full: '9999px' },
    // Body scale (xs–lg, line-height 1.6) and heading scale (xl–7xl, tighter).
    fontSize: {
      xs: ['12px', { lineHeight: '1.6' }],
      sm: ['14px', { lineHeight: '1.6' }],
      base: ['16px', { lineHeight: '1.6' }],
      lg: ['18px', { lineHeight: '1.6' }],
      xl: ['20px', { lineHeight: '1.4' }],
      '2xl': ['24px', { lineHeight: '1.3' }],
      '3xl': ['32px', { lineHeight: '1.2' }],
      '4xl': ['40px', { lineHeight: '1.15' }],
      '5xl': ['48px', { lineHeight: '1.08' }],
      '6xl': ['64px', { lineHeight: '1.04' }],
      '7xl': ['80px', { lineHeight: '1.02' }],
      '8xl': ['104px', { lineHeight: '1' }]
    },
    extend: {
      fontFamily: { sans: ['Geist', 'Inter', '"IBM Plex Sans Arabic"', 'system-ui', 'sans-serif'], mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'] },
      // Light theme. Text on white / #F5F5F7: fg 16.8:1 / 15.4:1, muted 5.1:1 / 4.7:1, accent 4.6:1.
      colors: {
        ink: { 950: '#FFFFFF', 900: '#F5F5F7', 800: '#E8E8ED', 700: '#D2D2D7' },
        fg: '#1D1D1F',
        muted: '#6E6E73',
        line: 'rgb(0 0 0 / 0.08)',
        accent: '#0066CC', accent2: '#7B61FF'
      },
      maxWidth: { measure: '70ch', page: '1120px', shell: '1360px' },
      minHeight: { svh: '100svh', tap: '48px' },
      minWidth: { tap: '48px', diagram: '960px' },
      maxHeight: { svh: '100svh' },
      transitionDuration: { DEFAULT: '200ms' },
      transitionTimingFunction: { DEFAULT: 'cubic-bezier(0, 0, 0.2, 1)' }
    }
  }
};
