/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{svelte,ts,js}'],
  theme: {
    extend: {
      colors: {
        ink: { 950: '#060A14', 900: '#0A1222', 850: '#0D1729', 800: '#101B30', 700: '#18263F', 600: '#22324F', 500: '#3A4D6B', 400: '#5A6E8E' },
        mist: { 50: '#EEF3FA', 100: '#DCE6F3', 200: '#C9D6E8', 300: '#A3B4CC', 400: '#7F92AE' },
        teal: { 700: '#0B3540', 600: '#0F4A55', 500: '#1C6E78' },
        cyan: { 500: '#2BB8C2', 400: '#4FD1D9', 300: '#8BE6EA', 200: '#BDF3F5' },
        amber: { 500: '#E08F2A', 400: '#F2A541', 300: '#FFC874', 200: '#FFE0AE' },
        coral: { 600: '#C9503A', 500: '#E8684A', 400: '#F28A6F' },
        alarm: { 500: '#FF3B4E', 400: '#FF6B79' },
        jade: { 500: '#3FB880', 400: '#5FD39B', 300: '#93E6BC' },
        kente: { gold: '#D9A441', green: '#2E7D5B', red: '#B23A2B' },
      },
      fontFamily: {
        display: ['"Unbounded"', 'system-ui', 'sans-serif'],
        sans: ['"IBM Plex Sans"', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        cond: ['"IBM Plex Sans Condensed"', '"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'Menlo', 'monospace'],
      },
      fontSize: { '2xs': ['11px', '14px'] },
      letterSpacing: { hud: '0.08em' },
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(.16,1,.3,1)',
        'in-expo': 'cubic-bezier(.7,0,.84,0)',
        spring: 'cubic-bezier(.34,1.56,.64,1)',
      },
      boxShadow: {
        glass: '0 1px 0 0 rgba(139,230,234,.10) inset, 0 0 0 1px rgba(58,77,107,.45), 0 18px 40px -18px rgba(0,0,0,.75)',
        lift: '0 10px 30px -12px rgba(0,0,0,.8)',
        'glow-cyan': '0 0 0 1px rgba(79,209,217,.55), 0 0 18px -2px rgba(79,209,217,.45)',
        'glow-amber': '0 0 0 1px rgba(242,165,65,.6), 0 0 18px -2px rgba(242,165,65,.45)',
        'glow-coral': '0 0 0 1px rgba(232,104,74,.6), 0 0 18px -2px rgba(232,104,74,.5)',
      },
      keyframes: {
        pulseRing: { '0%': { transform: 'scale(.6)', opacity: '.9' }, '100%': { transform: 'scale(2.2)', opacity: '0' } },
        breathe: { '0%,100%': { transform: 'translateY(0) scaleY(1)' }, '50%': { transform: 'translateY(-2px) scaleY(1.006)' } },
        blink: { '0%,92%,100%': { opacity: '1' }, '95%': { opacity: '.35' } },
        flicker: { '0%,100%': { opacity: '.85' }, '7%': { opacity: '.6' }, '9%': { opacity: '.95' }, '40%': { opacity: '.8' }, '42%': { opacity: '1' } },
        dash: { to: { strokeDashoffset: '-24' } },
        sweep: { to: { transform: 'rotate(360deg)' } },
        typing: { '0%,60%,100%': { transform: 'translateY(0)', opacity: '.4' }, '30%': { transform: 'translateY(-3px)', opacity: '1' } },
        shimmer: { '0%': { transform: 'translateX(-100%)' }, '100%': { transform: 'translateX(100%)' } },
      },
      animation: {
        'pulse-ring': 'pulseRing 1.8s cubic-bezier(.16,1,.3,1) infinite',
        breathe: 'breathe 4.2s ease-in-out infinite',
        flicker: 'flicker 5s steps(1) infinite',
        dash: 'dash 1s linear infinite',
        sweep: 'sweep 4s linear infinite',
        typing: 'typing 1.1s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
