/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Light theme: white + very light blue tints, slate text, Cornflower Blue for actions.
        // navy = headings (soft dark slate); no section uses it as a background any more.
        navy: {
          DEFAULT: '#1E293B',
          dark: '#0F172A',
          light: '#334155',
          surface: '#F1F5FD',
        },
        // Primary accent -> Cornflower Blue family
        // DEFAULT is a deepened cornflower so white-on-blue and blue-on-white text pass WCAG AA (4.7:1);
        // `brand` is the pure palette swatch, used for glows and decorative fills.
        teal: {
          DEFAULT: '#2F6BF0',
          brand: '#548CFF',
          hover: '#1E4FBF',
          dark: '#1A3F99',
          light: '#7FA8FF',
          subtle: '#EAF1FF',
          surface: '#3A74F2',
        },
        // Backgrounds / cards -> Paper White + cool neutrals
        warm: {
          ivory: '#FFFFFF',
          card: '#F8FAFF',
          border: '#E3E9F3',
          subtle: '#F1F5FD',
        },
        // Body text: slate (#475569 is 7.6:1 on white)
        charcoal: {
          DEFAULT: '#334155',
          muted: '#475569',
        },
        // Secondary text: #64748B is 4.8:1 on white (AA); light is for icons/decoration only
        steel: {
          DEFAULT: '#64748B',
          light: '#94A3B8',
          subtle: '#EEF2F8',
          border: '#D8E0EC',
        },
        // Secondary accent -> kept within the blue palette
        gold: {
          DEFAULT: '#2F6BF0',
          hover: '#1E4FBF',
          light: '#7FA8FF',
          subtle: '#EAF1FF',
          border: '#C9DCFF',
        },
        surface: {
          DEFAULT: '#F1F5FD',
          light: '#F8FAFF',
          dark: '#E6ECF8',
        },
        ink: {
          DEFAULT: '#475569',
          muted: '#64748B',
        }
      },
      // Slightly larger small sizes for easier reading
      fontSize: {
        xs: ['0.8125rem', { lineHeight: '1.25rem' }],
        sm: ['0.9375rem', { lineHeight: '1.5rem' }],
        base: ['1.0625rem', { lineHeight: '1.75rem' }],
      },
      fontFamily: {
        // Noto Sans Devanagari renders the Hindi campaign text (Inter/Manrope have no Devanagari glyphs)
        sans: ['Inter', 'Noto Sans Devanagari', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['Manrope', 'Inter', 'Noto Sans Devanagari', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      boxShadow: {
        // Softer, lighter shadows tinted with slate-blue
        'glass': '0 8px 24px rgba(30, 41, 59, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.65)',
        'glass-hover': '0 14px 32px rgba(30, 41, 59, 0.09), inset 0 1px 0 rgba(255, 255, 255, 0.8)',
        'glass-dark': '0 8px 24px rgba(30, 41, 59, 0.06)',
        'subtle': '0 1px 4px rgba(30, 41, 59, 0.05)',
        'card': '0 6px 18px rgba(30, 41, 59, 0.06)',
        'elevated': '0 12px 28px rgba(30, 41, 59, 0.10)',
        'gold-glow': '0 0 20px rgba(84, 140, 255, 0.28)',
        'liquid': '0 1px 0 rgba(255, 255, 255, 0.9) inset, 0 -1px 0 rgba(84, 140, 255, 0.08) inset, 0 10px 30px -8px rgba(30, 79, 191, 0.18), 0 2px 6px rgba(5, 5, 5, 0.04)',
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

