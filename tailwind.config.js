/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Palette: Paper White #FFFFFF · Ink Black #050505 · Cornflower Blue #548CFF
        // Dark surfaces + headings -> Ink Black family
        navy: {
          DEFAULT: '#050505',
          dark: '#000000',
          light: '#1C1C1E',
          surface: '#101012',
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
          card: '#F4F6FB',
          border: '#E5E9F2',
          subtle: '#EEF2FA',
        },
        charcoal: {
          DEFAULT: '#141416',
          muted: '#52555E',
        },
        steel: {
          DEFAULT: '#5B6472',
          light: '#8A93A3',
          subtle: '#EDEFF5',
          border: '#D3D9E4',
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
          DEFAULT: '#EEF2FB',
          light: '#F6F8FD',
          dark: '#E2E8F4',
        },
        ink: {
          DEFAULT: '#050505',
          muted: '#3A3D45',
        }
      },
      // Slightly larger small sizes for easier reading
      fontSize: {
        xs: ['0.8125rem', { lineHeight: '1.25rem' }],
        sm: ['0.9375rem', { lineHeight: '1.5rem' }],
        base: ['1.0625rem', { lineHeight: '1.75rem' }],
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['Manrope', 'Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      boxShadow: {
        'glass': '0 12px 32px rgba(5, 5, 5, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.65)',
        'glass-hover': '0 20px 40px rgba(5, 5, 5, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.8)',
        'glass-dark': '0 16px 36px rgba(0, 0, 0, 0.32), inset 0 1px 0 rgba(255, 255, 255, 0.12)',
        'subtle': '0 2px 8px rgba(5, 5, 5, 0.05)',
        'card': '0 8px 24px rgba(5, 5, 5, 0.07)',
        'elevated': '0 16px 36px rgba(5, 5, 5, 0.12)',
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

