// TODO: Imporitng ThemeProvider from RDS is not working. Need to copy this 
// file to the APP and use

import { CssBaseline } from "@mui/material";
import { darkTheme, lightTheme } from "./ThemePalettes";
import { createContext, useContext, useEffect, useMemo, useState, type FC, type ReactNode } from "react";
import { ThemeProvider as MUIThemeProvider } from '@mui/material/styles';

// Context Setup
type ThemeMode = 'light' | 'dark' | 'system';
interface ThemeContextType {
    theme: ThemeMode;
    setTheme: (theme: ThemeMode) => void;
    isDarkMode: boolean;
}

// Use React.createContext instead of just createContext
// This often has better TypeScript support
const ThemeContext = createContext<ThemeContextType | undefined>(undefined);
export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) throw new Error('useTheme must be used within a ThemeProvider');
    return context;
};

// Theme Provider
export const ThemeProvider: FC<{ children: ReactNode }> = ({ children }) => {
    const [theme, setTheme] = useState<ThemeMode>(() => {
        if (typeof window !== 'undefined') {
            return (localStorage.getItem('theme') as ThemeMode) || 'system';
        }
        return 'system';
    });

    const [isDarkMode, setIsDarkMode] = useState<boolean>(() =>
        theme === 'dark'
            ? true
            : theme === 'light'
                ? false
                : window.matchMedia('(prefers-color-scheme: dark)').matches
    );

    useEffect(() => {
        const media = window.matchMedia('(prefers-color-scheme: dark)');
        const update = () => theme === 'system' && setIsDarkMode(media.matches);
        media.addEventListener('change', update);
        return () => media.removeEventListener('change', update);
    }, [theme]);

    useEffect(() => {
        const dark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
        setIsDarkMode(dark);
        localStorage.setItem('theme', theme);
        document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
        // Could apply dynamic CSS variables here if needed
    }, [theme]);

    const value = useMemo(() => ({ theme, setTheme, isDarkMode }), [theme, isDarkMode]);

    return (

        <ThemeContext.Provider value={value}>
            <MUIThemeProvider theme={isDarkMode ? darkTheme : lightTheme}>
                <CssBaseline />
                {children}
            </MUIThemeProvider>
        </ThemeContext.Provider>

    );
};