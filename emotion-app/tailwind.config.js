/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        poppins: ['Poppins', 'sans-serif'],
        inter: ['Inter', 'sans-serif'],
      },
      colors: {
        brand: {
          blue:   '#4f8ef7',
          purple: '#9b59f5',
          pink:   '#f759ab',
          cyan:   '#00d2ff',
          green:  '#39ff7e',
          yellow: '#ffe259',
          red:    '#ff4757',
        },
        dark: {
          900: '#050810',
          800: '#0a0e1a',
          700: '#111827',
          600: '#1a1040',
        },
      },
      backgroundImage: {
        'grad-main':   'linear-gradient(135deg, #0a0e1a 0%, #1a1040 50%, #0f1e35 100%)',
        'grad-accent': 'linear-gradient(135deg, #4f8ef7 0%, #9b59f5 100%)',
        'grad-danger': 'linear-gradient(135deg, #ff4757 0%, #ff6b35 100%)',
        'grad-stress': 'linear-gradient(90deg, #39ff7e, #ffe259, #ff9f43, #ff4757)',
        'grad-purple': 'linear-gradient(135deg, #9b59f5 0%, #f759ab 100%)',
      },
      boxShadow: {
        card:  '0 8px 32px rgba(0,0,0,0.5), 0 1px 0 rgba(255,255,255,0.06) inset',
        glow:  '0 0 40px rgba(79,142,247,0.25)',
        'glow-red':    '0 0 40px rgba(255,71,87,0.35)',
        'glow-green':  '0 0 40px rgba(57,255,126,0.3)',
        'glow-purple': '0 0 40px rgba(155,89,245,0.3)',
      },
      animation: {
        'float':      'float 3s ease-in-out infinite',
        'pulse-slow': 'pulse 2s ease-in-out infinite',
        'scan':       'scanDown 3s linear infinite',
        'slide-up':   'slideUp 0.5s cubic-bezier(0.34,1.56,0.64,1)',
        'blink':      'blink 1.5s ease-in-out infinite',
        'shake':      'shake 0.6s ease',
        'fade-in':    'fadeIn 0.4s ease',
        'slide-in-right': 'slideInRight 0.3s ease',
      },
      keyframes: {
        float:        { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-6px)' } },
        scanDown:     { '0%': { top: '0%' }, '100%': { top: '100%' } },
        slideUp:      { from: { opacity: 0, transform: 'translateY(40px) scale(0.95)' }, to: { opacity: 1, transform: 'translateY(0) scale(1)' } },
        blink:        { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.3 } },
        fadeIn:       { from: { opacity: 0 }, to: { opacity: 1 } },
        shake:        { '0%,100%': { transform: 'translateX(0)' }, '20%': { transform: 'translateX(-8px) rotate(-1deg)' }, '40%': { transform: 'translateX(8px) rotate(1deg)' }, '60%': { transform: 'translateX(-5px)' }, '80%': { transform: 'translateX(5px)' } },
        slideInRight: { from: { opacity: 0, transform: 'translateX(20px)' }, to: { opacity: 1, transform: 'translateX(0)' } },
      },
      backdropBlur: { xs: '4px' },
    },
  },
  plugins: [],
};
