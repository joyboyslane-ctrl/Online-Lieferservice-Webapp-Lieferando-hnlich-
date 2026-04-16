// Tailwind CSS Konfiguration: Warmes Food-Delivery Design-System
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Warme dunkle Basis
        base: { DEFAULT: '#0F0A07', surface: '#1A1108', card: '#231810' },
        surface: '#1A1108',
        card: '#231810',
        // Haupt-Akzentfarbe: Tiefes Orange-Rot
        brand: {
          DEFAULT: '#FF5722',
          light: '#FF8A65',
          dark: '#E64A19',
          subtle: 'rgba(255,87,34,0.12)',
        },
        // Warme Cremetöne für Text
        warm: { DEFAULT: '#FFF8F5', muted: '#C4B5AC', faint: '#7A6860' },
        // Status
        success: '#4CAF50',
        warning: '#FFC107',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      animation: {
        'fade-up': 'fadeUp 0.5s ease forwards',
        'fade-in': 'fadeIn 0.3s ease forwards',
        'slide-up': 'slideUp 0.4s cubic-bezier(0.16,1,0.3,1) forwards',
        'pulse-brand': 'pulseBrand 2s ease-in-out infinite',
        'shimmer': 'shimmer 2s infinite',
      },
      keyframes: {
        fadeUp: { '0%': { opacity: '0', transform: 'translateY(20px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: { '0%': { transform: 'translateY(100%)' }, '100%': { transform: 'translateY(0)' } },
        pulseBrand: { '0%,100%': { boxShadow: '0 0 0 0 rgba(255,87,34,0.4)' }, '50%': { boxShadow: '0 0 0 8px rgba(255,87,34,0)' } },
        shimmer: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
      },
      boxShadow: {
        'card': '0 2px 12px rgba(0,0,0,0.3)',
        'card-hover': '0 8px 32px rgba(0,0,0,0.5)',
        'brand': '0 4px 20px rgba(255,87,34,0.35)',
      },
    },
  },
  plugins: [],
}
