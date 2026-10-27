/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#142B46',
          dark: '#0D1E31',
          light: '#1D3B5E',
          surface: '#183454',
        },
        teal: {
          DEFAULT: '#126B68',
          hover: '#0D5553',
          dark: '#093E3C',
          light: '#1B8784',
          subtle: '#E8F3F2',
          surface: '#0F5855',
        },
        warm: {
          ivory: '#FAF8F3',
          card: '#F6F2E9',
          border: '#EDE5D8',
          subtle: '#F2ECE0',
        },
        charcoal: {
          DEFAULT: '#292F36',
          muted: '#454E57',
        },
        steel: {
          DEFAULT: '#65768A',
          light: '#8B9BAE',
          subtle: '#DDE4EA',
          border: '#CCD7E0',
        },
        gold: {
          DEFAULT: '#C49A52',
          hover: '#B08741',
          light: '#D8B26E',
          subtle: '#F7F1E5',
          border: '#E8D4B0',
        },
        surface: {
          DEFAULT: '#E9EFF2',
          light: '#F4F7F9',
          dark: '#DFE7EB',
        },
        ink: {
          DEFAULT: '#17232F',
          muted: '#3B4A59',
        }
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['Manrope', 'Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      boxShadow: {
        'glass': '0 12px 32px rgba(20, 43, 70, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.65)',
        'glass-hover': '0 20px 40px rgba(20, 43, 70, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.8)',
        'glass-dark': '0 16px 36px rgba(0, 0, 0, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.12)',
        'subtle': '0 2px 8px rgba(20, 43, 70, 0.04)',
        'card': '0 8px 24px rgba(20, 43, 70, 0.06)',
        'elevated': '0 16px 36px rgba(20, 43, 70, 0.10)',
        'gold-glow': '0 0 20px rgba(196, 154, 82, 0.22)',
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

