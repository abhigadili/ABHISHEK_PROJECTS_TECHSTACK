/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  safelist: [
    // Typography variants - Used dynamically in Typography component (src/components/common/Typography/Typography.tsx)
    // These are selected via object mapping based on the variant prop
    'text-display-large',
    'text-display-medium',
    'text-headline-large',
    'text-headline-medium',
    'text-headline-small',
    'text-title-large',
    'text-title-medium',
    'text-title-small',
    'text-label-large',
    'text-label-medium',
    'text-label-small',
    'text-body-large',
    'text-body-medium',
    'text-body-small',
    'font-display',
    'font-headline',
    'font-title',
    'font-label',
    'font-body',
  ],
  darkMode: ['class'],
  theme: {
    extend: {
      /**
       * RDS Color System — maps Tailwind utility classes to CSS custom properties.
       *
       * Source of truth: src/styles/index.css (defines --md-sys-color-* variables).
       *
       * All keys are prefixed with "rds-" so that consuming applications can
       * safely merge this config via deepmerge without colliding with their own
       * color names (e.g. their own "primary" or "surface").
       *
       * Usage in components:
       *   bg-rds-primary          → var(--md-sys-color-primary)
       *   text-rds-on-surface     → var(--md-sys-color-on-surface)
       *   border-rds-outline      → var(--md-sys-color-outline)
       *
       * To customise colours in a consuming app, override the CSS custom
       * properties — do NOT rename or duplicate these Tailwind keys.
       */
      colors: {
        // M3 System Colors
        'rds-surface': {
          DEFAULT: 'var(--md-sys-color-surface)',
          'variant': 'var(--md-sys-color-surface-variant)',
          'dim': 'var(--md-sys-color-surface-dim)',
          'bright': 'var(--md-sys-color-surface-bright)',
          'container-lowest': 'var(--md-sys-color-surface-container-lowest)',
          'container-low': 'var(--md-sys-color-surface-container-low)',
          'container': 'var(--md-sys-color-surface-container)',
          'container-high': 'var(--md-sys-color-surface-container-high)',
          'container-highest': 'var(--md-sys-color-surface-container-highest)',
        },
        'rds-inverse': {
          'surface': 'var(--md-sys-color-inverse-surface)',
        },
        'rds-primary': {
          DEFAULT: 'var(--md-sys-color-primary)',
          'container': 'var(--md-sys-color-primary-container)',
          'hover': 'var(--md-sys-color-primary-hover)',
          'pressed': 'var(--md-sys-color-primary-pressed)',
        },
        'rds-secondary': {
          DEFAULT: 'var(--md-sys-color-secondary)',
          'container': 'var(--md-sys-color-secondary-container)',
          'hover': 'var(--md-sys-color-secondary-hover)',
          'pressed': 'var(--md-sys-color-secondary-pressed)',
        },
        'rds-success': {
          DEFAULT: 'var(--md-sys-color-success)',
          'container': 'var(--md-sys-color-success-container)',
          'hover': 'var(--md-sys-color-success-hover)',
          'pressed': 'var(--md-sys-color-success-pressed)',
        },
        'rds-error': {
          DEFAULT: 'var(--md-sys-color-error)',
          'container': 'var(--md-sys-color-error-container)',
          'hover': 'var(--md-sys-color-error-hover)',
          'pressed': 'var(--md-sys-color-error-pressed)',
        },
        'rds-on': {
          'surface': 'var(--md-sys-color-on-surface)',
          'surface-variant': 'var(--md-sys-color-on-surface-variant)',
          'inverse-surface': 'var(--md-sys-color-on-inverse-surface)',
          'primary': 'var(--md-sys-color-on-primary)',
          'primary-container': 'var(--md-sys-color-on-primary-container)',
          'secondary': 'var(--md-sys-color-on-secondary)',
          'secondary-container': 'var(--md-sys-color-on-secondary-container)',
          'success': 'var(--md-sys-color-on-success)',
          'success-container': 'var(--md-sys-color-on-success-container)',
          'error': 'var(--md-sys-color-on-error)',
          'error-container': 'var(--md-sys-color-on-error-container)',
        },
        'rds-outline': {
          DEFAULT: 'var(--md-sys-color-outline)',
          'variant': 'var(--md-sys-color-outline-variant)',
        },
        'rds-scrim': 'var(--md-sys-color-scrim)',
        'rds-shadow': 'var(--md-sys-color-shadow)',
        'rds-brand': {
          primary: 'var(--color-brand-primary)',
          secondary: 'var(--color-brand-secondary)',
        },
      },
      screens: {
        'compact': {'max': '599px'},
        'medium': '600px',
        'expanded': '1240px',
      },
      height: {
        'top-app-bar-mobile': '64px',
        'top-app-bar-desktop': '72px',
      },
      minHeight: {
        'touch-target': '48px',
      },
      minWidth: {
        'touch-target': '48px',
      },
      spacing: {
        'navigation-rail': '80px',
        'navigation-drawer': '360px',
      },
      transitionDuration: {
        'standard': '300ms',
      },
      boxShadow: {
        'elevation-1': 'var(--md-sys-elevation-1)',
        'elevation-2': 'var(--md-sys-elevation-2)',
        'elevation-3': 'var(--md-sys-elevation-3)',
      },
      animation: {
        'fade-in': 'fade-in 300ms cubic-bezier(0.2, 0, 0, 1)',
        'fade-out': 'fade-out 300ms cubic-bezier(0.2, 0, 0, 1)',
        'slide-in': 'slide-in 300ms cubic-bezier(0.2, 0, 0, 1)',
        'slide-out': 'slide-out 300ms cubic-bezier(0.2, 0, 0, 1)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'fade-out': {
          '0%': { opacity: '1' },
          '100%': { opacity: '0' },
        },
        'slide-in': {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'slide-out': {
          '0%': { transform: 'translateY(0)', opacity: '1' },
          '100%': { transform: 'translateY(10px)', opacity: '0' },
        },
      },
      fontWeight: {
        display: '400', // M3 Display - lighter for large text
        headline: '500', // M3 Headline - medium weight
        title: '500', // M3 Title - medium weight
        label: '500', // M3 Label - medium weight
        body: '400', // M3 Body - regular weight for readability
      },
      fontSize: {
        // Display - large promotional text
        'display-large': ['40px', { lineHeight: '48px', fontWeight: '400' }],
        'display-medium': ['32px', { lineHeight: '40px', fontWeight: '400' }],
        // Headline - section headers
        'headline-large': ['28px', { lineHeight: '36px', fontWeight: '500' }],
        'headline-medium': ['24px', { lineHeight: '32px', fontWeight: '500' }],
        'headline-small': ['20px', { lineHeight: '28px', fontWeight: '500' }],
        // Title - card titles, list headers
        'title-large': ['18px', { lineHeight: '26px', fontWeight: '500' }],
        'title-medium': ['15px', { lineHeight: '22px', fontWeight: '500' }],
        'title-small': ['13px', { lineHeight: '18px', fontWeight: '500' }],
        // Label - buttons, form labels, tabs
        'label-large': ['13px', { lineHeight: '18px', fontWeight: '500' }],
        'label-medium': ['11px', { lineHeight: '16px', fontWeight: '500' }],
        'label-small': ['10px', { lineHeight: '14px', fontWeight: '500' }],
        // Body - paragraph text, descriptions
        'body-large': ['14px', { lineHeight: '20px', fontWeight: '400' }],
        'body-medium': ['13px', { lineHeight: '20px', fontWeight: '400' }],
        'body-small': ['11px', { lineHeight: '16px', fontWeight: '400' }],
      },
      fontFamily: {
        'display': ['Inter', 'sans-serif'],
        'headline': ['Inter', 'sans-serif'],
        'title': ['Inter', 'sans-serif'],
        'label': ['Inter', 'sans-serif'],
        'body': ['Inter', 'sans-serif'],
        'sans': ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};