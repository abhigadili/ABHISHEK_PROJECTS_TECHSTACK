/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: ['class'],
  theme: {
    extend: {
      colors: {
        // M3 System Colors
        'surface': {
          DEFAULT: 'var(--md-sys-color-surface)',
          'variant': 'var(--md-sys-color-surface-variant)',
          'container-lowest': 'var(--md-sys-color-surface-container-lowest)',
          'container-low': 'var(--md-sys-color-surface-container-low)',
          'container': 'var(--md-sys-color-surface-container)',
          'container-high': 'var(--md-sys-color-surface-container-high)',
          'container-highest': 'var(--md-sys-color-surface-container-highest)',
        },
        'primary': {
          DEFAULT: 'var(--md-sys-color-primary)',
          'container': 'var(--md-sys-color-primary-container)',
          'hover': 'var(--md-sys-color-primary-hover)',
          'pressed': 'var(--md-sys-color-primary-pressed)',
        },
        'secondary': {
          DEFAULT: 'var(--md-sys-color-secondary)',
          'container': 'var(--md-sys-color-secondary-container)',
          'hover': 'var(--md-sys-color-secondary-hover)',
          'pressed': 'var(--md-sys-color-secondary-pressed)',
        },
        'success': {
          DEFAULT: 'var(--md-sys-color-success)',
          'container': 'var(--md-sys-color-success-container)',
          'hover': 'var(--md-sys-color-success-hover)',
          'pressed': 'var(--md-sys-color-success-pressed)',
        },
        'error': {
          DEFAULT: 'var(--md-sys-color-error)',
          'container': 'var(--md-sys-color-error-container)',
          'hover': 'var(--md-sys-color-error-hover)',
          'pressed': 'var(--md-sys-color-error-pressed)',
        },
        'on': {
          'surface': 'var(--md-sys-color-on-surface)',
          'surface-variant': 'var(--md-sys-color-on-surface-variant)',
          'primary': 'var(--md-sys-color-on-primary)',
          'primary-container': 'var(--md-sys-color-on-primary-container)',
          'secondary': 'var(--md-sys-color-on-secondary)',
          'secondary-container': 'var(--md-sys-color-on-secondary-container)',
          'success': 'var(--md-sys-color-on-success)',
          'success-container': 'var(--md-sys-color-on-success-container)',
          'error': 'var(--md-sys-color-on-error)',
          'error-container': 'var(--md-sys-color-on-error-container)',
        },
        'outline': {
          DEFAULT: 'var(--md-sys-color-outline)',
          'variant': 'var(--md-sys-color-outline-variant)',
        },
        brand: {
          primary: 'var(--color-brand-primary)',
          secondary: 'var(--color-brand-secondary)',
          accent: 'var(--color-brand-accent)',
        },
      },
      screens: {
        'compact': { 'max': '599px' },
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
        display: '500', // M3 Display
        headline: '500', // M3 Headline
        title: '600', // M3 Title
        label: '500', // M3 Label
        body: '500', // M3 Body
      },
      fontSize: {
        'display-large': ['57px', { lineHeight: '64px', fontWeight: '500' }],
        'display-medium': ['45px', { lineHeight: '52px', fontWeight: '500' }],
        'display-small': ['36px', { lineHeight: '44px', fontWeight: '500' }],
        'headline-large': ['32px', { lineHeight: '40px', fontWeight: '500' }],
        'headline-medium': ['28px', { lineHeight: '36px', fontWeight: '500' }],
        'headline-small': ['24px', { lineHeight: '32px', fontWeight: '500' }],
        'title-large': ['22px', { lineHeight: '28px', fontWeight: '500' }],
        'title-medium': ['16px', { lineHeight: '24px', fontWeight: '600' }],
        'title-small': ['14px', { lineHeight: '20px', fontWeight: '600' }],
        'label-large': ['14px', { lineHeight: '20px', fontWeight: '600' }],
        'label-medium': ['12px', { lineHeight: '16px', fontWeight: '600' }],
        'label-small': ['11px', { lineHeight: '16px', fontWeight: '600' }],
        'body-large': ['16px', { lineHeight: '24px', fontWeight: '500' }],
        'body-medium': ['14px', { lineHeight: '20px', fontWeight: '500' }],
        'body-small': ['12px', { lineHeight: '16px', fontWeight: '500' }],
      },
    },
  },
  plugins: [],
};