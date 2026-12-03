/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Blue-and-white clinic palette with high-contrast text hierarchy.
      // Red only for errors/destructive actions (Tailwind red-*); green only for WhatsApp.
      colors: {
        // Primary & accent blues
        blue: {
          DEFAULT: '#0866E9', // Primary interactive blue, links, active states
          2: '#0758C7',       // Hover / darker primary blue & important highlights
          secondary: '#3985F5', // Secondary accent blue
          soft: '#EAF3FF',    // Light blue surface fills (chips, notes, footer)
          line: '#C5DAF7',    // Accent borders
          rule: '#B5CEF2',    // Dividers inside light-blue panels
        },
        navy: '#102B60',      // Main headings & deep navy contrast
        heading: '#174A91',   // Section headings
        highlight: '#0758C7', // Important highlights
        label: '#263B5B',     // Form labels & strong metadata
        // Highlight accent (yellow badge/rule only; never white text on it)
        yellow: {
          DEFAULT: '#FFD23F',
          dark: '#F5B400',
          bg: '#FFF9E5',
        },
        whatsapp: '#25D366',
        page: '#F5F9FF',      // Page / alternating section background
        card: '#FFFFFF',      // Card background
        line: '#D7E4F5',      // Standard borders and dividers
        ink: '#172B4D',       // Primary text
        body: '#26364D',      // Body copy (dark slate)
        muted: '#52647D',     // Secondary text (AA+ contrast on white & #F5F9FF)
      },
      // Comfortable base & small font sizes
      fontSize: {
        xs: ['0.8125rem', { lineHeight: '1.35rem' }],   // 13px
        sm: ['0.9375rem', { lineHeight: '1.5rem' }],    // 15px
        base: ['1.0625rem', { lineHeight: '1.75rem' }], // 17px
      },
      fontFamily: {
        // Hind covers Devanagari and Latin, so Hindi and English text share one typeface
        sans: ['Hind', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['Hind', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        // The English name heading ("Dr. Deepa Tewari") only
        serif: ['"DM Serif Display"', 'Georgia', 'serif'],
      },
      boxShadow: {
        'glass': '0 8px 24px rgba(16, 43, 96, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.85)',
        'glass-hover': '0 14px 32px rgba(16, 43, 96, 0.10), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
        'glass-dark': '0 8px 24px rgba(16, 43, 96, 0.07)',
        'subtle': '0 2px 8px rgba(16, 43, 96, 0.05)',
        'card': '0 6px 18px rgba(16, 43, 96, 0.07)',
        'elevated': '0 12px 28px rgba(16, 43, 96, 0.12)',
        'liquid': '0 1px 0 rgba(255, 255, 255, 0.95) inset, 0 8px 24px -8px rgba(8, 102, 233, 0.16), 0 2px 6px rgba(16, 43, 96, 0.05)',
        'btn': '0 6px 16px rgba(8, 102, 233, 0.22)',
        'offer': '0 10px 28px rgba(8, 102, 233, 0.10)',
        'dialog': '0 24px 60px rgba(16, 43, 96, 0.28)',
      },
      borderRadius: {
        'xl': '16px',
        '2xl': '20px',
        '3xl': '24px',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.7 },
        }
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'pulse-subtle': 'pulseSubtle 3s ease-in-out infinite',
      }
    },
  },
  plugins: [],
}
