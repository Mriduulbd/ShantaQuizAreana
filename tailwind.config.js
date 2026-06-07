/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Playfair Display"', 'serif'],
        body: ['"DM Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        brand: {
          50:  '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#f97316',
          600: '#ea580c',
          700: '#c2410c',
          800: '#9a3412',
          900: '#7c2d12',
        },
        navy: {
          50:  '#f0f4ff',
          100: '#e0e9ff',
          200: '#c7d6fe',
          300: '#a5b8fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#1e3a8a',
          800: '#1e2a5e',
          900: '#0f172a',
        }
      },
      animation: {
        'slide-up': 'slideUp 0.4s ease-out',
        'slide-in': 'slideIn 0.3s ease-out',
        'fade-in': 'fadeIn 0.4s ease-out',
        'pulse-ring': 'pulseRing 2s infinite',
        'bounce-in': 'bounceIn 0.5s cubic-bezier(0.36, 0.07, 0.19, 0.97)',
        'count-down': 'countDown linear forwards',
      },
      keyframes: {
        slideUp: { from: { transform:'translateY(20px)', opacity:0 }, to: { transform:'translateY(0)', opacity:1 } },
        slideIn: { from: { transform:'translateX(-20px)', opacity:0 }, to: { transform:'translateX(0)', opacity:1 } },
        fadeIn: { from: { opacity:0 }, to: { opacity:1 } },
        pulseRing: { '0%,100%': { boxShadow:'0 0 0 0 rgba(249,115,22,0.4)' }, '50%': { boxShadow:'0 0 0 12px rgba(249,115,22,0)' } },
        bounceIn: { '0%': { transform:'scale(0.8)', opacity:0 }, '60%': { transform:'scale(1.05)' }, '100%': { transform:'scale(1)', opacity:1 } },
        countDown: { from: { strokeDashoffset: 0 }, to: { strokeDashoffset: 283 } },
      }
    },
  },
  plugins: [],
}
