export const CHART_COLORS = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#14b8a6', '#ec4899'];
export const chartColor = (i: number) => CHART_COLORS[i % CHART_COLORS.length];
export const tokens = {
  light: {
    bg: '#f4f6fb',
    surface: '#ffffff',
    surface2: '#f1f4f9',
    border: '#e2e8f0',
    text: '#0f172a',
    muted: '#64748b',
    primary: '#4f46e5',
    primaryContrast: '#ffffff',
  },
  dark: {
    bg: '#0b1020',
    surface: '#131a2e',
    surface2: '#182038',
    border: '#263052',
    text: '#e8ecf6',
    muted: '#8c97b5',
    primary: '#818cf8',
    primaryContrast: '#0b1020',
  },
};
