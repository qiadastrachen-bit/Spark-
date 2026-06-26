/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'dy-black': '#000000',
        'dy-deep': '#0A0A0A',
        'dy-surface': '#111111',
        'dy-card': '#1A1A1A',
        'dy-border': '#2A2A2A',
        'dy-elevated': '#222222',
        'dy-text': '#FFFFFF',
        'dy-text-secondary': '#999999',
        'dy-text-muted': '#666666',
        'dy-accent': '#FF0050',
        'dy-accent-glow': '#FF3377',
        'dy-cyan': '#00D2FF',
        'dy-cyan-glow': '#33DDFF',
        'dy-orange': '#FF6B00',
        'dy-orange-glow': '#FF9933',
        'dy-gold': '#FFD700',
      },
      fontFamily: {
        'display': ['system-ui', '-apple-system', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'sans-serif'],
      },
      animation: {
        'card-shuffle': 'cardShuffle 0.8s ease-in-out infinite',
        'card-reveal': 'cardReveal 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
        'card-glow': 'cardGlow 2s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'slide-up': 'slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'slide-down': 'slideDown 0.3s ease-out forwards',
        'bounce-in': 'bounceIn 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
        'shake': 'shake 0.5s ease-in-out',
        'spin-slow': 'spin 8s linear infinite',
        'gradient-shift': 'gradientShift 3s ease infinite',
      },
      keyframes: {
        cardShuffle: {
          '0%, 100%': { transform: 'translateY(0) rotate(0deg)' },
          '25%': { transform: 'translateY(-8px) rotate(2deg)' },
          '50%': { transform: 'translateY(-4px) rotate(-1deg)' },
          '75%': { transform: 'translateY(-12px) rotate(1deg)' },
        },
        cardReveal: {
          '0%': { transform: 'scale(0.8) rotateY(-90deg)', opacity: '0' },
          '100%': { transform: 'scale(1) rotateY(0deg)', opacity: '1' },
        },
        cardGlow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(255, 0, 80, 0.3)' },
          '50%': { boxShadow: '0 0 40px rgba(255, 0, 80, 0.6)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.6', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.05)' },
        },
        slideUp: {
          '0%': { transform: 'translateY(100%)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-100%)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        bounceIn: {
          '0%': { transform: 'scale(0.3)', opacity: '0' },
          '50%': { transform: 'scale(1.05)' },
          '70%': { transform: 'scale(0.9)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-8px)' },
          '75%': { transform: 'translateX(8px)' },
        },
        gradientShift: {
          '0%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0% 50%' },
        },
      },
      backgroundImage: {
        'gradient-accent': 'linear-gradient(135deg, #FF0050 0%, #FF6B00 50%, #00D2FF 100%)',
        'gradient-hero': 'linear-gradient(180deg, rgba(255,0,80,0.15) 0%, rgba(0,0,0,0) 60%)',
      },
    },
  },
  plugins: [],
}
