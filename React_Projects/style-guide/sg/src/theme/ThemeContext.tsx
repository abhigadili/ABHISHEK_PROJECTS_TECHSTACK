import "../styles/index.css";

import { CssBaseline } from "@mui/material";
import { ThemeProvider as MUIThemeProvider, alpha } from "@mui/material/styles";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type FC,
  type ReactNode,
} from "react";

import { darkTheme, lightTheme } from "./theme";

export type ThemeMode = "light" | "dark" | "system";

interface ThemeContextType {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  isDarkMode: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within a ThemeProvider");
  return context;
};

//  Extend the theme with common color utility functions
const extendTheme = (theme: any) => ({
  ...theme,
  alpha,
  lighten: (color: string, amount: number) => {
    // Simple lighten function implementation
    // For now, we'll use alpha as a fallback
    // In a real implementation, you'd want to use a color manipulation library
    return alpha(color, Math.max(0, 1 - amount));
  },
  darken: (color: string, amount: number) => {
    // Simple darken function implementation
    return alpha(color, Math.min(1, 1 + amount));
  },
  saturate: (color: string, _amount: number) => {
    // Simple saturate function implementation
    return alpha(color, 1);
  },
  desaturate: (color: string, _amount: number) => {
    // Simple desaturate function implementation
    return alpha(color, 1);
  },
});

export const ThemeProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof window !== "undefined") {
      return (localStorage.getItem("theme") as ThemeMode) || "system";
    }
    return "system";
  });

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() =>
    theme === "dark"
      ? true
      : theme === "light"
      ? false
      : window.matchMedia("(prefers-color-scheme: dark)").matches
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const update = () => theme === "system" && setIsDarkMode(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [theme]);

  useEffect(() => {
    const dark = theme === "dark";
    setIsDarkMode(dark);
    localStorage.setItem("theme", theme);
    document.documentElement.setAttribute(
      "data-theme",
      dark ? "dark" : "light"
    );
  }, [theme]);

  const value = useMemo(
    () => ({ theme, setTheme, isDarkMode }),
    [theme, isDarkMode]
  );

  return (
    <ThemeContext.Provider value={value}>
      <MUIThemeProvider
        theme={extendTheme(isDarkMode ? darkTheme : lightTheme)}
      >
        <CssBaseline />
        {children}
      </MUIThemeProvider>
    </ThemeContext.Provider>
  );
};
