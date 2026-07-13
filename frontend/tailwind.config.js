/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#11141B', // primary dark surface / heading text
        mist: '#F2F4F7', // light app background
        surface: '#FFFFFF', // card surfaces on mist
        line: '#E2E5EA', // hairline borders
        muted: '#5C6370', // secondary text
        signal: {
          DEFAULT: '#E8A33D', // signature "on-air" amber accent
          light: '#FBEAD0',
          dark: '#C7822A',
        },
        ready: '#2FAE8D', // success / high score
        alert: '#E15B5B', // error / low score
        axis: {
          technical: '#2F8FAE',
          communication: '#E8A33D',
          problem: '#6E62C9',
          confidence: '#D9685A',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(17,20,27,0.04), 0 8px 24px -8px rgba(17,20,27,0.08)',
        glow: '0 0 0 1px rgba(232,163,61,0.35), 0 0 24px -4px rgba(232,163,61,0.45)',
      },
      keyframes: {
        'fade-slide-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'gauge-fill': {
          '0%': { strokeDashoffset: 'var(--gauge-empty)' },
          '100%': { strokeDashoffset: 'var(--gauge-offset)' },
        },
      },
      animation: {
        'fade-slide-up': 'fade-slide-up 0.35s ease-out both',
        'gauge-fill': 'gauge-fill 1s cubic-bezier(0.16, 1, 0.3, 1) both',
      },
    },
  },
  plugins: [],
};
