export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: {
    fontFamily: { sans: ['Geist', 'Inter', 'system-ui', 'sans-serif'], mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'], ar: ['Cairo', 'sans-serif'] },
    colors: { ink: { 950: '#05060A', 900: '#0A0C12', 850: '#0F121A', 800: '#151925', 700: '#1F2433', 600: '#2B3245' } },
    keyframes: { marquee: { to: { transform: 'translateX(-50%)' } }, blink: { '50%': { opacity: 0 } } },
    animation: { marquee: 'marquee 40s linear infinite', blink: 'blink 1s step-end infinite' }
  } }
};
