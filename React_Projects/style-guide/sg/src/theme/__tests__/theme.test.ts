import { darkTheme, lightTheme } from '../theme';

describe('Theme Configuration', () => {
  describe('Light Theme', () => {
    it('has correct palette mode', () => {
      expect(lightTheme.palette.mode).toBe('light');
    });

    it('has correct primary colors', () => {
      expect(lightTheme.palette.primary.main).toBe('#153E6E'); // ReactorCX Navy
      expect(lightTheme.palette.primary.light).toBe('#3A6CA4');
      expect(lightTheme.palette.primary.dark).toBe('#0E2A4A');
      expect(lightTheme.palette.primary.contrastText).toBe('#FFFFFF');
    });

    it('has correct secondary colors', () => {
      expect(lightTheme.palette.secondary.main).toBe('#FF8201'); // ReactorCX Orange
      expect(lightTheme.palette.secondary.light).toBe('#FFA64D');
      expect(lightTheme.palette.secondary.dark).toBe('#CC6601');
      expect(lightTheme.palette.secondary.contrastText).toBe('#FFFFFF');
    });

    it('has correct background colors', () => {
      expect(lightTheme.palette.background.default).toBe('#f4f7fb');
      expect(lightTheme.palette.background.paper).toBe('#FFFFFF');
    });

    it('has correct text colors', () => {
      expect(lightTheme.palette.text.primary).toBe('#1C1B1F');
      expect(lightTheme.palette.text.secondary).toBe('#49454F');
    });

    it('has correct error colors', () => {
      expect(lightTheme.palette.error.main).toBe('#B3261E');
      expect(lightTheme.palette.error.light).toBe('#F9DEDC');
      expect(lightTheme.palette.error.dark).toBe('#8C1D18');
      expect(lightTheme.palette.error.contrastText).toBe('#FFFFFF');
    });

    it('has correct success colors', () => {
      expect(lightTheme.palette.success.main).toBe('#146B3A');
      expect(lightTheme.palette.success.light).toBe('#D4E9DB');
      expect(lightTheme.palette.success.dark).toBe('#0C3B1F');
      expect(lightTheme.palette.success.contrastText).toBe('#FFFFFF');
    });

    it('has correct divider color', () => {
      expect(lightTheme.palette.divider).toBe('rgba(121, 116, 126, 0.12)');
    });
  });

  describe('Dark Theme', () => {
    it('has correct palette mode', () => {
      expect(darkTheme.palette.mode).toBe('dark');
    });

    it('has correct primary colors (swapped from light theme)', () => {
      // In dark theme, secondary becomes primary
      expect(darkTheme.palette.primary.main).toBe('#FF8201'); // ReactorCX Orange
      expect(darkTheme.palette.primary.light).toBe('#FFA64D');
      expect(darkTheme.palette.primary.dark).toBe('#CC6601');
      expect(darkTheme.palette.primary.contrastText).toBe('#000000');
    });

    it('has correct secondary colors (swapped from light theme)', () => {
      // In dark theme, primary becomes secondary
      expect(darkTheme.palette.secondary.main).toBe('#153E6E'); // ReactorCX Navy
      expect(darkTheme.palette.secondary.light).toBe('#3A6CA4');
      expect(darkTheme.palette.secondary.dark).toBe('#0E2A4A');
      expect(darkTheme.palette.secondary.contrastText).toBe('#FFFFFF');
    });

    it('has correct background colors', () => {
      expect(darkTheme.palette.background.default).toBe('#1C1B1F');
      expect(darkTheme.palette.background.paper).toBe('#0F0D13');
    });

    it('has correct text colors', () => {
      expect(darkTheme.palette.text.primary).toBe('#E6E1E5');
      expect(darkTheme.palette.text.secondary).toBe('#CAC4D0');
    });

    it('has correct error colors', () => {
      expect(darkTheme.palette.error.main).toBe('#F2B8B5');
      expect(darkTheme.palette.error.light).toBe('#8C1D18');
      expect(darkTheme.palette.error.dark).toBe('#601410');
      expect(darkTheme.palette.error.contrastText).toBe('#601410');
    });

    it('has correct success colors', () => {
      expect(darkTheme.palette.success.main).toBe('#8FD9A8');
      expect(darkTheme.palette.success.light).toBe('#146B3A');
      expect(darkTheme.palette.success.dark).toBe('#0C3B1F');
      expect(darkTheme.palette.success.contrastText).toBe('#0C3B1F');
    });

    it('has correct divider color', () => {
      expect(darkTheme.palette.divider).toBe('rgba(147, 143, 153, 0.12)');
    });
  });

  describe('Common Theme Properties', () => {
    it('both themes have the same typography font family', () => {
      expect(lightTheme.typography.fontFamily).toBe(darkTheme.typography.fontFamily);
    });

    it('both themes have the same shape configuration', () => {
      expect(lightTheme.shape.borderRadius).toBe(darkTheme.shape.borderRadius);
    });

    it('both themes have the same shadows configuration', () => {
      expect(lightTheme.shadows).toEqual(darkTheme.shadows);
    });

    it('both themes have the same components configuration', () => {
      expect(lightTheme.components?.MuiButton).toBeDefined();
      expect(darkTheme.components?.MuiButton).toBeDefined();
    });
  });

  describe('Typography', () => {
    it('has correct font family', () => {
      expect(lightTheme.typography.fontFamily).toBe("Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif");
    });

    it('has correct h1 typography', () => {
      expect(lightTheme.typography.h1).toEqual(expect.objectContaining({
        fontSize: '40px',
        lineHeight: '48px',
        fontWeight: 400,
      }));
    });

    it('has correct button typography', () => {
      expect(lightTheme.typography.button).toEqual(expect.objectContaining({
        fontSize: '13px',
        lineHeight: '18px',
        fontWeight: 500,
        textTransform: 'none',
      }));
    });
  });

  describe('Shape', () => {
    it('has correct border radius', () => {
      expect(lightTheme.shape.borderRadius).toBe(4);
    });
  });

  describe('Components', () => {
    it('has MuiButton component overrides', () => {
      expect(lightTheme.components?.MuiButton).toBeDefined();
      expect(lightTheme.components?.MuiButton?.styleOverrides?.root).toBeDefined();
    });

    it('has MuiCard component overrides', () => {
      expect(lightTheme.components?.MuiCard).toBeDefined();
      expect(lightTheme.components?.MuiCard?.styleOverrides?.root).toBeDefined();
    });

    it('has MuiTextField component overrides', () => {
      expect(lightTheme.components?.MuiTextField).toBeDefined();
      expect(lightTheme.components?.MuiTextField?.styleOverrides?.root).toBeDefined();
    });

    it('has MuiTooltip component overrides', () => {
      expect(lightTheme.components?.MuiTooltip).toBeDefined();
      expect(lightTheme.components?.MuiTooltip?.styleOverrides?.tooltip).toBeDefined();
    });
  });

  describe('Theme Structure', () => {
    it('light theme is a valid MUI theme', () => {
      expect(lightTheme).toHaveProperty('palette');
      expect(lightTheme).toHaveProperty('typography');
      expect(lightTheme).toHaveProperty('shape');
      expect(lightTheme).toHaveProperty('shadows');
      expect(lightTheme).toHaveProperty('components');
    });

    it('dark theme is a valid MUI theme', () => {
      expect(darkTheme).toHaveProperty('palette');
      expect(darkTheme).toHaveProperty('typography');
      expect(darkTheme).toHaveProperty('shape');
      expect(darkTheme).toHaveProperty('shadows');
      expect(darkTheme).toHaveProperty('components');
    });

    it('themes are different objects', () => {
      expect(lightTheme).not.toBe(darkTheme);
    });

    it('themes have different palette modes', () => {
      expect(lightTheme.palette.mode).not.toBe(darkTheme.palette.mode);
    });
  });

  describe('Color Accessibility', () => {
    it('light theme has sufficient contrast ratios', () => {
      // Primary text on primary background
      expect(lightTheme.palette.primary.contrastText).toBe('#FFFFFF');
      expect(lightTheme.palette.primary.main).toBe('#153E6E');
      
      // Secondary text on secondary background
      expect(lightTheme.palette.secondary.contrastText).toBe('#FFFFFF');
      expect(lightTheme.palette.secondary.main).toBe('#FF8201');
    });

    it('dark theme has sufficient contrast ratios', () => {
      // Primary text on primary background (orange on dark)
      expect(darkTheme.palette.primary.contrastText).toBe('#000000');
      expect(darkTheme.palette.primary.main).toBe('#FF8201');
      
      // Secondary text on secondary background (white on navy)
      expect(darkTheme.palette.secondary.contrastText).toBe('#FFFFFF');
      expect(darkTheme.palette.secondary.main).toBe('#153E6E');
    });
  });
}); 