/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: ['class'],
  theme: {
    extend: {
      colors: {
        // M3 System Colors
        'surface': {
          DEFAULT: 'rgb(var(--color-surface) / <alpha-value>)',
          'dim': 'rgb(var(--color-surface-dim) / <alpha-value>)',
          'bright': 'rgb(var(--color-surface-bright) / <alpha-value>)',
          'container-lowest': 'rgb(var(--color-surface-container-lowest) / <alpha-value>)',
          'container-low': 'rgb(var(--color-surface-container-low) / <alpha-value>)',
          'container': 'rgb(var(--color-surface-container) / <alpha-value>)',
          'container-high': 'rgb(var(--color-surface-container-high) / <alpha-value>)',
          'container-highest': 'rgb(var(--color-surface-container-highest) / <alpha-value>)',
        },
        'primary': {
          DEFAULT: 'rgb(var(--color-primary) / <alpha-value>)',
          'container': 'rgb(var(--color-primary-container) / <alpha-value>)',
        },
        'secondary': {
          DEFAULT: 'rgb(var(--color-secondary) / <alpha-value>)',
          'container': 'rgb(var(--color-secondary-container) / <alpha-value>)',
        },
        'success': {
          DEFAULT: 'rgb(var(--color-success) / <alpha-value>)',
          'container': 'rgb(var(--color-success-container) / <alpha-value>)',
        },
        'on': {
          'surface': 'rgb(var(--color-on-surface) / <alpha-value>)',
          'surface-variant': 'rgb(var(--color-on-surface-variant) / <alpha-value>)',
          'primary': 'rgb(var(--color-on-primary) / <alpha-value>)',
          'primary-container': 'rgb(var(--color-on-primary-container) / <alpha-value>)',
          'secondary': 'rgb(var(--color-on-secondary) / <alpha-value>)',
          'secondary-container': 'rgb(var(--color-on-secondary-container) / <alpha-value>)',
          'success': 'rgb(var(--color-on-success) / <alpha-value>)',
          'success-container': 'rgb(var(--color-on-success-container) / <alpha-value>)',
        },
        'outline': {
          DEFAULT: 'rgb(var(--color-outline) / <alpha-value>)',
          'variant': 'rgb(var(--color-outline-variant) / <alpha-value>)',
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
        'elevation-1': 'var(--elevation-1)',
        'elevation-2': 'var(--elevation-2)',
        'elevation-3': 'var(--elevation-3)',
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
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        'slide-out': {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-100%)' },
        },
      },
    },
  },
  plugins: [
    require('tailwindcss-animate'),
  ],
};