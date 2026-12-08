import { type PaletteMode } from '@mui/material';
import { createTheme, type ThemeOptions } from '@mui/material/styles';

// Define the ReactorCX brand colors
const brandColors = {
  primary: {
    main: '#153E6E', // ReactorCX Navy
    light: '#3A6CA4',
    dark: '#0E2A4A',
    contrastText: '#FFFFFF',
  },
  secondary: {
    main: '#FF8201', // ReactorCX Orange
    light: '#FFA64D',
    dark: '#CC6601',
    contrastText: '#FFFFFF',
  },
};

// Create a theme instance for each mode (light/dark)
const getDesignTokens = (mode: PaletteMode): ThemeOptions => ({
  palette: {
    mode,
    ...(mode === 'light'
      ? {
          // Light mode
          primary: brandColors.primary,
          secondary: brandColors.secondary,
          background: {
            default: '#f4f7fb', // --md-sys-color-surface
            paper: '#FFFFFF', // --md-sys-color-surface-container-lowest
          },
          text: {
            primary: '#1C1B1F', // --md-sys-color-on-surface
            secondary: '#49454F', // --md-sys-color-on-surface-variant
          },
          error: {
            main: '#B3261E', // --md-sys-color-error
            light: '#F9DEDC', // --md-sys-color-error-container
            dark: '#8C1D18',
            contrastText: '#FFFFFF', // --md-sys-color-on-error
          },
          success: {
            main: '#146B3A', // --md-sys-color-success
            light: '#D4E9DB', // --md-sys-color-success-container
            dark: '#0C3B1F',
            contrastText: '#FFFFFF', // --md-sys-color-on-success
          },
          divider: 'rgba(121, 116, 126, 0.12)', // --md-sys-color-outline with opacity
        }
      : {
          // Dark mode - Use secondary color as primary in dark theme
          primary: {
            ...brandColors.secondary,
            main: '#FF8201', // Use secondary (orange) as primary in dark mode
            contrastText: '#000000', // --md-sys-color-on-secondary (dark mode)
          },
          secondary: {
            ...brandColors.primary,
            main: '#153E6E', // Use primary (navy) as secondary in dark mode
            contrastText: '#FFFFFF', // --md-sys-color-on-primary (dark mode)
          },
          background: {
            default: '#1C1B1F', // --md-sys-color-surface (dark mode)
            paper: '#0F0D13', // --md-sys-color-surface-container-lowest (dark mode)
          },
          text: {
            primary: '#E6E1E5', // --md-sys-color-on-surface (dark mode)
            secondary: '#CAC4D0', // --md-sys-color-on-surface-variant (dark mode)
          },
          error: {
            main: '#F2B8B5', // --md-sys-color-error (dark mode)
            light: '#8C1D18', // --md-sys-color-error-container (dark mode)
            dark: '#601410',
            contrastText: '#601410', // --md-sys-color-on-error (dark mode)
          },
          success: {
            main: '#8FD9A8', // --md-sys-color-success (dark mode)
            light: '#146B3A', // --md-sys-color-success-container (dark mode)
            dark: '#0C3B1F',
            contrastText: '#0C3B1F', // --md-sys-color-on-success (dark mode)
          },
          divider: 'rgba(147, 143, 153, 0.12)', // --md-sys-color-outline with opacity (dark mode)
        }),
  },
  typography: {
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    // Display - h1 (large promotional text)
    h1: {
      fontSize: '40px',
      lineHeight: '48px',
      fontWeight: 400,
    },
    // Display Medium - h2
    h2: {
      fontSize: '32px',
      lineHeight: '40px',
      fontWeight: 400,
    },
    // Headline Large - h3
    h3: {
      fontSize: '28px',
      lineHeight: '36px',
      fontWeight: 500,
    },
    // Headline Medium - h4
    h4: {
      fontSize: '24px',
      lineHeight: '32px',
      fontWeight: 500,
    },
    // Headline Small - h5
    h5: {
      fontSize: '20px',
      lineHeight: '28px',
      fontWeight: 500,
    },
    // Title Large - h6
    h6: {
      fontSize: '18px',
      lineHeight: '26px',
      fontWeight: 500,
    },
    // Title Medium - subtitle1
    subtitle1: {
      fontSize: '15px',
      lineHeight: '22px',
      fontWeight: 500,
    },
    // Title Small - subtitle2
    subtitle2: {
      fontSize: '13px',
      lineHeight: '18px',
      fontWeight: 500,
    },
    // Body Large - body1
    body1: {
      fontSize: '14px',
      lineHeight: '20px',
      fontWeight: 400,
    },
    // Body Medium - body2
    body2: {
      fontSize: '13px',
      lineHeight: '20px',
      fontWeight: 400,
    },
    // Label Large - button
    button: {
      fontSize: '13px',
      lineHeight: '18px',
      fontWeight: 500,
      textTransform: 'none',
    },
    // Body Small - caption
    caption: {
      fontSize: '11px',
      lineHeight: '16px',
      fontWeight: 400,
    },
    // Label Small - overline
    overline: {
      fontSize: '10px',
      lineHeight: '14px',
      fontWeight: 500,
      textTransform: 'uppercase',
    },
  },
  shape: {
    borderRadius: 4, // Default border radius
  },
  shadows: [
    'none',
    'var(--md-sys-elevation-1)', // elevation-1
    'var(--md-sys-elevation-2)', // elevation-2
    'var(--md-sys-elevation-3)', // elevation-3
    // Fill in the rest with default MUI shadows
    '0px 2px 4px -1px rgba(0,0,0,0.2),0px 4px 5px 0px rgba(0,0,0,0.14),0px 1px 10px 0px rgba(0,0,0,0.12)',
    '0px 3px 5px -1px rgba(0,0,0,0.2),0px 5px 8px 0px rgba(0,0,0,0.14),0px 1px 14px 0px rgba(0,0,0,0.12)',
    '0px 3px 5px -1px rgba(0,0,0,0.2),0px 6px 10px 0px rgba(0,0,0,0.14),0px 1px 18px 0px rgba(0,0,0,0.12)',
    '0px 4px 5px -2px rgba(0,0,0,0.2),0px 7px 10px 1px rgba(0,0,0,0.14),0px 2px 16px 1px rgba(0,0,0,0.12)',
    '0px 5px 5px -3px rgba(0,0,0,0.2),0px 8px 10px 1px rgba(0,0,0,0.14),0px 3px 14px 2px rgba(0,0,0,0.12)',
    '0px 5px 6px -3px rgba(0,0,0,0.2),0px 9px 12px 1px rgba(0,0,0,0.14),0px 3px 16px 2px rgba(0,0,0,0.12)',
    '0px 6px 6px -3px rgba(0,0,0,0.2),0px 10px 14px 1px rgba(0,0,0,0.14),0px 4px 18px 3px rgba(0,0,0,0.12)',
    '0px 6px 7px -4px rgba(0,0,0,0.2),0px 11px 15px 1px rgba(0,0,0,0.14),0px 4px 20px 3px rgba(0,0,0,0.12)',
    '0px 7px 8px -4px rgba(0,0,0,0.2),0px 12px 17px 2px rgba(0,0,0,0.14),0px 5px 22px 4px rgba(0,0,0,0.12)',
    '0px 7px 8px -4px rgba(0,0,0,0.2),0px 13px 19px 2px rgba(0,0,0,0.14),0px 5px 24px 4px rgba(0,0,0,0.12)',
    '0px 7px 9px -4px rgba(0,0,0,0.2),0px 14px 21px 2px rgba(0,0,0,0.14),0px 5px 26px 4px rgba(0,0,0,0.12)',
    '0px 8px 9px -5px rgba(0,0,0,0.2),0px 15px 22px 2px rgba(0,0,0,0.14),0px 6px 28px 5px rgba(0,0,0,0.12)',
    '0px 8px 10px -5px rgba(0,0,0,0.2),0px 16px 24px 2px rgba(0,0,0,0.14),0px 6px 30px 5px rgba(0,0,0,0.12)',
    '0px 8px 11px -5px rgba(0,0,0,0.2),0px 17px 26px 2px rgba(0,0,0,0.14),0px 6px 32px 5px rgba(0,0,0,0.12)',
    '0px 9px 11px -5px rgba(0,0,0,0.2),0px 18px 28px 2px rgba(0,0,0,0.14),0px 7px 34px 6px rgba(0,0,0,0.12)',
    '0px 9px 12px -6px rgba(0,0,0,0.2),0px 19px 29px 2px rgba(0,0,0,0.14),0px 7px 36px 6px rgba(0,0,0,0.12)',
    '0px 10px 13px -6px rgba(0,0,0,0.2),0px 20px 31px 3px rgba(0,0,0,0.14),0px 8px 38px 7px rgba(0,0,0,0.12)',
    '0px 10px 13px -6px rgba(0,0,0,0.2),0px 21px 33px 3px rgba(0,0,0,0.14),0px 8px 40px 7px rgba(0,0,0,0.12)',
    '0px 10px 14px -6px rgba(0,0,0,0.2),0px 22px 35px 3px rgba(0,0,0,0.14),0px 8px 42px 7px rgba(0,0,0,0.12)',
    '0px 11px 14px -7px rgba(0,0,0,0.2),0px 23px 36px 3px rgba(0,0,0,0.14),0px 9px 44px 8px rgba(0,0,0,0.12)',
    '0px 11px 15px -7px rgba(0,0,0,0.2),0px 24px 38px 3px rgba(0,0,0,0.14),0px 9px 46px 8px rgba(0,0,0,0.12)',
  ],
  components: {
    MuiButtonBase: {
      defaultProps: {
        disableRipple: true,
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 4,
          textTransform: 'none',
          fontWeight: 400,
          padding: '8px 16px',
        },
        contained: {
          boxShadow: 'none',
          '&:hover': {
            boxShadow: 'none',
          },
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
          style: {
            padding: '6px 12px',
            fontSize: '0.875rem',
          },
        },
        {
          props: { size: 'large' },
          style: {
            padding: '12px 24px',
            fontSize: '1rem',
          },
        },
      ],
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          fontWeight: 400, // Normal font weight for button groups
        },
      },
    },
    // Override font weight for buttons used in button groups
    '.rcx-button-group': {
      '& .MuiButton-root, & .MuiToggleButton-root': {
        fontWeight: '400 !important',
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 4,
          boxShadow: 'none',
          border: '1px solid var(--md-sys-color-outline-variant)',
        },
      },
    },
    MuiCardHeader: {
      styleOverrides: {
        root: {
          padding: 16,
        },
      },
    },
    MuiCardContent: {
      styleOverrides: {
        root: {
          padding: 16,
          '&:last-child': {
            paddingBottom: 16,
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 4,
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 4,
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 4,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          boxShadow: 'none',
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          lineHeight: 1.3,
          fontSize: '0.875rem',
          padding: '8px 12px',
          borderRadius: 4,
          maxWidth: 300,
          backgroundColor: 'var(--md-sys-color-inverse-surface)',
          color: 'var(--md-sys-color-on-inverse-surface)',
        },
        popper: {
          '&[data-popper-placement*="top"] .MuiTooltip-tooltip': {
            marginBottom: 8,
          },
          '&[data-popper-placement*="bottom"] .MuiTooltip-tooltip': {
            marginTop: 8,
          },
          '&[data-popper-placement*="left"] .MuiTooltip-tooltip': {
            marginRight: 8,
          },
          '&[data-popper-placement*="right"] .MuiTooltip-tooltip': {
            marginLeft: 8,
          },
        },
      },
      defaultProps: {
        placement: 'top',
        arrow: false,
      },
    },
    MuiDataGrid: {
      styleOverrides: {
        root: {
          '& .MuiDataGrid-columnHeaderTitle': {
            fontSize: '0.813rem',
          },
          '& .MuiDataGrid-cell': {
            fontSize: '0.875rem',
          },
          '& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within': {
            outline: 'none',
          },
          '& .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-columnHeader:focus-within': {
            outline: 'none',
          },
        },
      },
    },
  },
});

// Create the theme
export const lightTheme = createTheme(getDesignTokens('light'));
export const darkTheme = createTheme(getDesignTokens('dark'));

export default lightTheme;