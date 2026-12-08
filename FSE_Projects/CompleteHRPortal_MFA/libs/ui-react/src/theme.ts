import { createTheme, type Theme } from '@mui/material/styles';
import type { ThemeMode } from '@hrp/remote-contract';
import { tokens } from '@hrp/design-tokens';

export function createHrTheme(mode: ThemeMode): Theme {
  const t = tokens[mode];
  return createTheme({
    palette: {
      mode,
      primary: { main: t.primary, contrastText: t.primaryContrast },
      secondary: { main: mode === 'dark' ? '#38bdf8' : '#0ea5e9' },
      success: { main: mode === 'dark' ? '#4ade80' : '#16a34a' },
      warning: { main: mode === 'dark' ? '#fbbf24' : '#d97706' },
      error: { main: mode === 'dark' ? '#f87171' : '#dc2626' },
      background: { default: t.bg, paper: t.surface },
      text: { primary: t.text, secondary: t.muted },
      divider: t.border,
    },
    shape: { borderRadius: 10 },
    typography: {
      fontFamily: 'var(--hrp-font)',
      fontSize: 14,
      h1: { fontSize: '1.75rem', fontWeight: 700 },
      h2: { fontSize: '1.4rem', fontWeight: 700 },
      h3: { fontSize: '1.15rem', fontWeight: 650 },
      h4: { fontSize: '1.05rem', fontWeight: 650 },
      button: { textTransform: 'none', fontWeight: 600 },
    },
    components: {
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: { root: { borderRadius: 10, paddingInline: 16 } },
      },
      MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
      MuiCard: {
        styleOverrides: {
          root: { borderRadius: 12, border: `1px solid ${t.border}`, boxShadow: 'var(--hrp-shadow-sm)' },
        },
      },
      MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 10, background: t.surface } } },
      MuiTextField: { defaultProps: { size: 'small', fullWidth: true } },
      MuiSelect: { defaultProps: { size: 'small' } },
      MuiAutocomplete: { defaultProps: { size: 'small' } },
      MuiTableCell: {
        styleOverrides: {
          root: {
            padding: '12px 16px',
            borderColor: t.border,
            fontSize: 13.5,
            '&:first-of-type': { paddingLeft: 20 },
            '&:last-of-type': { paddingRight: 20 },
          },
          head: {
            fontWeight: 650,
            color: t.muted,
            fontSize: 11.5,
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            background: t.surface2,
            whiteSpace: 'nowrap',
            padding: '12px 16px',
          },
        },
      },
      MuiTableRow: { styleOverrides: { root: { '&:last-child td': { borderBottom: 0 } } } },
      MuiTablePagination: { styleOverrides: { root: { borderTop: `1px solid ${t.border}` } } },
      MuiDialog: { styleOverrides: { paper: { borderRadius: 16 } } },
      MuiTooltip: { defaultProps: { arrow: true } },
      MuiChip: { styleOverrides: { root: { fontWeight: 600 } } },
      MuiTab: { styleOverrides: { root: { textTransform: 'none', fontWeight: 600, minHeight: 44 } } },
    },
  });
}
