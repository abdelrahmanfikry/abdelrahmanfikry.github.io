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
    borderRadius: { none: '0', sm: '4px', DEFAULT: '8px', lg: '16px', full: '9999px' },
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
      '7xl': ['80px', { lineHeight: '1.02' }]
    },
    extend: {
      fontFamily: { sans: ['Geist', 'Inter', '"IBM Plex Sans Arabic"', 'system-ui', 'sans-serif'], mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'] },
      // Text pairs checked against ink-950 and ink-900: fg 17:1, muted 7.4:1, accent 8.2:1.
      colors: {
        ink: { 950: '#05060A', 900: '#0B0D13', 800: '#12151D', 700: '#1C2029' },
        fg: '#F4F4F5',
        muted: '#A1A1AA',
        line: 'rgb(255 255 255 / 0.1)',
        accent: '#4CB782'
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
