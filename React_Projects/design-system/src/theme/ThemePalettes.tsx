import type { PaletteMode } from '@mui/material';
import { createTheme, type ThemeOptions } from '@mui/material/styles';

// Brand Colors
const brandColors = {
  primary: {
    main: '#153E6E',
    light: '#3A6CA4',
    dark: '#0E2A4A',
    contrastText: '#FFFFFF',
  },
  secondary: {
    main: '#FF8201',
    light: '#FFA64D',
    dark: '#CC6601',
    contrastText: '#FFFFFF',
  },
  accent: {
    main: '#6B21A8',
    contrastText: '#FFFFFF',
  },
};

// Generate Theme Options
const getDesignTokens = (mode: PaletteMode): ThemeOptions => ({
  palette: {
    mode,
    primary: {
      ...brandColors[mode === 'dark' ? 'secondary' : 'primary'],
      main: '#153E6E',
      contrastText: '#FFFFFF',
    },
    secondary: {
      ...brandColors[mode === 'dark' ? 'primary' : 'secondary'],
      main: '#FF8201',
      contrastText: mode === 'dark' ? '#000000' : '#FFFFFF',
    },
    background: {
      default: mode === 'dark' ? '#1C1B1F' : '#FFFBFE',
      paper: mode === 'dark' ? '#0F0D13' : '#FFFFFF',
    },
    text: {
      primary: mode === 'dark' ? '#E6E1E5' : '#1C1B1F',
      secondary: mode === 'dark' ? '#CAC4D0' : '#49454F',
    },
    error: {
      main: mode === 'dark' ? '#F2B8B5' : '#B3261E',
      light: mode === 'dark' ? '#8C1D18' : '#F9DEDC',
      dark: mode === 'dark' ? '#601410' : '#8C1D18',
      contrastText: mode === 'dark' ? '#601410' : '#FFFFFF',
    },
    success: {
      main: mode === 'dark' ? '#8FD9A8' : '#146B3A',
      light: mode === 'dark' ? '#146B3A' : '#D4E9DB',
      dark: '#0C3B1F',
      contrastText: '#0C3B1F',
    },
    divider: mode === 'dark'
      ? 'rgba(147, 143, 153, 0.12)'
      : 'rgba(121, 116, 126, 0.12)',
  },
  typography: {
    fontFamily: "'Roboto Flex', sans-serif",
    h1: { fontSize: '57px', lineHeight: '64px', fontWeight: 400, letterSpacing: '-0.25px' },
    h2: { fontSize: '45px', lineHeight: '52px', fontWeight: 400 },
    h3: { fontSize: '36px', lineHeight: '44px', fontWeight: 400 },
    h4: { fontSize: '32px', lineHeight: '40px', fontWeight: 400 },
    h5: { fontSize: '28px', lineHeight: '36px', fontWeight: 400 },
    h6: { fontSize: '24px', lineHeight: '32px', fontWeight: 400 },
    subtitle1: { fontSize: '22px', lineHeight: '28px', fontWeight: 400 },
    subtitle2: { fontSize: '16px', lineHeight: '24px', fontWeight: 500, letterSpacing: '0.15px' },
    body1: { fontSize: '16px', lineHeight: '24px', fontWeight: 400 },
    body2: { fontSize: '14px', lineHeight: '20px', fontWeight: 400, letterSpacing: '0.25px' },
    button: {
      fontSize: '14px',
      lineHeight: '20px',
      fontWeight: 500,
      letterSpacing: '0.1px',
      textTransform: 'none',
    },
    caption: { fontSize: '12px', lineHeight: '16px', fontWeight: 400, letterSpacing: '0.4px' },
    overline: {
      fontSize: '11px',
      lineHeight: '16px',
      fontWeight: 500,
      letterSpacing: '0.5px',
      textTransform: 'uppercase',
    },
  },
  shape: { borderRadius: 8 },
  shadows: [
    'none',
    'var(--md-sys-elevation-1)',
    'var(--md-sys-elevation-2)',
    'var(--md-sys-elevation-3)',
    'var(--md-sys-elevation-3)',
    'var(--md-sys-elevation-3)',
    'var(--md-sys-elevation-3)',
    'var(--md-sys-elevation-3)',
    'var(--md-sys-elevation-3)',
    'var(--md-sys-elevation-3)',
    'var(--md-sys-elevation-3)',
    'var(--md-sys-elevation-3)',
    'var(--md-sys-elevation-3)',
    'var(--md-sys-elevation-3)',
    'var(--md-sys-elevation-3)',
    'var(--md-sys-elevation-3)',
    'var(--md-sys-elevation-3)',
    'var(--md-sys-elevation-3)',
    'var(--md-sys-elevation-3)',
    'var(--md-sys-elevation-3)',
    'var(--md-sys-elevation-3)',
    'var(--md-sys-elevation-3)',
    'var(--md-sys-elevation-3)',
    'var(--md-sys-elevation-3)',
    'var(--md-sys-elevation-3)'
  ],
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          textTransform: 'none',
          fontWeight: 500,
          padding: '8px 16px',
        },
        contained: {
          boxShadow: 'none',
          '&:hover': { boxShadow: 'none' },
        },
        outlined: {
          borderColor: 'var(--md-sys-color-outline)',
          '&:hover': {
            backgroundColor: 'var(--md-sys-color-surface-container-high)',
            borderColor: 'var(--md-sys-color-outline)',
          },
        },
        text: {
          '&:hover': {
            backgroundColor: 'var(--md-sys-color-primary-container)',
          },
        },
      },
      variants: [
        {
          props: { size: 'small' },
          style: { padding: '6px 12px', fontSize: '0.875rem' },
        },
        {
          props: { size: 'large' },
          style: { padding: '12px 24px', fontSize: '1rem' },
        },
      ],
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: 'none',
          border: '1px solid var(--md-sys-color-outline-variant)',
        },
      },
    },
    MuiCardHeader: {
      styleOverrides: { root: { padding: 16 } },
    },
    MuiCardContent: {
      styleOverrides: {
        root: {
          padding: 16,
          '&:last-child': { paddingBottom: 16 },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 8,
          },
        },
      },
    },
    MuiChip: { styleOverrides: { root: { borderRadius: 16 } } },
    MuiTab: { styleOverrides: { root: { textTransform: 'none', fontWeight: 500 } } },
    MuiAlert: { styleOverrides: { root: { borderRadius: 8 } } },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          boxShadow: 'none',
        },
      },
    },
  },
});

// Themes
export const lightTheme = createTheme(getDesignTokens('light'));
export const darkTheme = createTheme(getDesignTokens('dark'));

