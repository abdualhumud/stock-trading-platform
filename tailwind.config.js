import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    join(__dirname, 'index.html'),
    join(__dirname, 'src/**/*.{js,ts,jsx,tsx}'),
  ],
  theme: {
    extend: {
      colors: {
        // Dark base
        surface: {
          50:  '#f8fafc',
          100: '#1e293b',
          200: '#172033',
          300: '#0f172a',
          400: '#0a1120',
          500: '#060d18',
        },
        // Accent green (bullish)
        bull: {
          DEFAULT: '#22c55e',
          muted: '#166534',
          glow: 'rgba(34,197,94,0.15)',
        },
        // Accent red (bearish)
        bear: {
          DEFAULT: '#ef4444',
          muted: '#7f1d1d',
          glow: 'rgba(239,68,68,0.15)',
        },
        // Brand accent
        accent: {
          DEFAULT: '#6366f1',
          muted: '#3730a3',
          glow: 'rgba(99,102,241,0.2)',
        },
        // Chart colors
        chart: {
          candle_up: '#26a69a',
          candle_dn: '#ef5350',
          volume:    '#334155',
          grid:      '#1e293b',
          text:      '#94a3b8',
          wick:      '#64748b',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        card:   '0 1px 3px rgba(0,0,0,0.4), 0 1px 2px rgba(0,0,0,0.6)',
        glow:   '0 0 20px rgba(99,102,241,0.2)',
        'bull-glow': '0 0 10px rgba(34,197,94,0.3)',
        'bear-glow': '0 0 10px rgba(239,68,68,0.3)',
      },
      backgroundImage: {
        'gradient-dark': 'linear-gradient(135deg, #0f172a 0%, #060d18 100%)',
        'gradient-card': 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
        'gradient-bull': 'linear-gradient(135deg, rgba(34,197,94,0.1) 0%, transparent 100%)',
        'gradient-bear': 'linear-gradient(135deg, rgba(239,68,68,0.1) 0%, transparent 100%)',
      },
      animation: {
        'pulse-bull': 'pulse 2s cubic-bezier(0.4,0,0.6,1) infinite',
        'fade-in':    'fadeIn 0.3s ease-out',
        'slide-up':   'slideUp 0.3s ease-out',
        'ticker':     'ticker 20s linear infinite',
      },
      keyframes: {
        fadeIn:  { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp: { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        ticker:  { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
      },
    },
  },
  plugins: [],
}
