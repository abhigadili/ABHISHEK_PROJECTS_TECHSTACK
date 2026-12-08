import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    primary: {
      main: '#e86a10',
      light: '#ff8f3d',
      dark: '#c45100',
    },
    secondary: {
      main: '#76b900',
      light: '#8ed600',
      dark: '#5c8f00',
    },
  },
  typography: {
    fontFamily: '"Lato", sans-serif',
    h1: {
      fontFamily: '"SouthwestSans-Bold", "Lato", sans-serif',
    },
    h2: {
      fontFamily: '"SouthwestSans-Bold", "Lato", sans-serif',
    },
    h3: {
      fontFamily: '"SouthwestSans-Bold", "Lato", sans-serif',
    },
    h4: {
      fontFamily: '"SouthwestSans-Bold", "Lato", sans-serif',
    },
    h5: {
      fontFamily: '"SouthwestSans-Bold", "Lato", sans-serif',
    },
    h6: {
      fontFamily: '"SouthwestSans-Bold", "Lato", sans-serif',
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 4,
          fontWeight: 500,
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: '#ffffff',
        },
      },
    },
  },
});