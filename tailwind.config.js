/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Lexend', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderWidth: {
        3: '3px',
      },
      borderRadius: {
        card: 'var(--radius-card)',
        control: 'var(--radius-control)',
      },
      colors: {
        // Tokens sémantiques pilotés par data-theme (voir src/index.css)
        canvas: 'rgb(var(--bg-canvas) / <alpha-value>)',
        surface: 'rgb(var(--bg-surface) / <alpha-value>)',
        ink: 'rgb(var(--text-ink) / <alpha-value>)',
        muted: 'rgb(var(--text-muted) / <alpha-value>)',
        line: 'rgb(var(--border-subtle) / <alpha-value>)',
        accent: 'rgb(var(--accent-primary) / <alpha-value>)',
        'accent-ink': 'rgb(var(--accent-contrast) / <alpha-value>)',
        'accent-soft': 'rgb(var(--accent-soft) / <alpha-value>)',
        brand: {
          50: '#fff7ed',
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
        grammar: {
          verb: '#EF4444',
          verbBg: '#FEE2E2',
          verbBorder: '#F87171',
          subject: '#3B82F6',
          subjectBg: '#DBEAFE',
          subjectBorder: '#60A5FA',
          complement: '#10B981',
          complementBg: '#D1FAE5',
          complementBorder: '#34D399',
        },
        ps5: {
          blue: '#00439C',
          light: '#0070D1',
          dark: '#0B1426',
        }
      },
      animation: {
        'wiggle': 'wiggle 1s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
        'bounce-soft': 'bounceSoft 2s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
      },
      keyframes: {
        wiggle: {
          '0%, 100%': { transform: 'rotate(-4deg)' },
          '50%': { transform: 'rotate(4deg)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        bounceSoft: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '1', filter: 'drop-shadow(0 0 15px rgba(249, 115, 22, 0.4))' },
          '50%': { opacity: '0.85', filter: 'drop-shadow(0 0 25px rgba(249, 115, 22, 0.7))' },
        }
      }
    },
  },
  plugins: [],
}
