/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: 'var(--surface)',
        'surface-container-lowest': 'var(--surface-container-lowest)',
        'surface-container-low': 'var(--surface-container-low)',
        'surface-container': 'var(--surface-container)',
        'surface-container-high': 'var(--surface-container-high)',
        'surface-container-highest': 'var(--surface-container-highest)',
        'surface-variant': 'var(--surface-variant)',
        'surface-tint': 'var(--surface-tint)',
        
        primary: 'var(--primary)',
        'primary-container': 'var(--primary-container)',
        'primary-fixed': 'var(--primary-fixed)',
        'on-primary': 'var(--on-primary)',
        
        secondary: 'var(--secondary)',
        'secondary-container': 'var(--secondary-container)',
        'on-secondary': 'var(--on-secondary)',
        
        tertiary: 'var(--tertiary)',
        'error-container': 'var(--error-container)',
        'on-error-container': 'var(--on-error-container)',
        
        'on-background': 'var(--on-background)',
        'on-surface': 'var(--on-surface)',
        'on-surface-variant': 'var(--on-surface-variant)',
        
        'outline-variant': 'var(--outline-variant)',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        label: ['Manrope', 'sans-serif'],
      },
      typography: (theme) => ({
        DEFAULT: {
          css: {
            color: 'var(--on-background)',
            h1: { color: 'var(--on-background)', fontFamily: theme('fontFamily.display').join(', ') },
            h2: { color: 'var(--on-background)', fontFamily: theme('fontFamily.display').join(', ') },
            h3: { color: 'var(--on-background)' },
            h4: { color: 'var(--on-background)' },
            strong: { color: 'var(--on-background)' },
            a: { color: 'var(--primary)' },
            blockquote: {
              borderLeftColor: 'rgba(133, 173, 255, 0.3)',
              color: 'var(--on-surface-variant)',
            },
            code: {
              backgroundColor: 'var(--surface-container-high)',
              color: 'var(--primary-fixed)',
              padding: '0.2em 0.4em',
              borderRadius: '0.25rem',
              fontWeight: 400,
            },
            'code::before': { content: '""' },
            'code::after': { content: '""' },
            hr: { borderColor: 'var(--outline-variant)' }
          }
        }
      })
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}
