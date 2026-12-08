import { Check, Moon, Palette, Sun, Users } from "lucide-react";

import { CodeBlock } from "../../components/CodeBlock";
import { Card, CardContent } from "../../index";
import { PageHeader } from "../../components/PageHeader";
import { PageNavigation } from "../../components/PageNavigation";
import { SectionHeader } from "../../components/SectionHeader";
import { useTheme } from "../../theme";

const Theming = () => {
  const { theme, setTheme } = useTheme();

  const themeOptions = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: Palette },
  ];
  return (
    <div className="p-6 mx-auto space-y-12 max-w-7xl">
      {/* Header */}
      <PageHeader
            title="Theming" 
            description="Learn how to customize and extend the default theme to match your brand's visual identity with complete setup instructions."
            icon={<Palette />}
          />


      <div className="flex flex-col gap-8 3xl:flex-row">
        <div className="flex-1 min-w-0">
          {/* Theme Switcher Section */}
          <section id="theme-switcher" className="mb-12">
            <SectionHeader title="Theme Switcher" />
            <Card>
              <CardContent>
                <div className="space-y-6">
                  <p className="text-[--md-sys-color-on-surface]">
                    Test the theme switching functionality below. The theme
                    switcher allows users to toggle between light, dark, and
                    system themes.
                  </p>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    {themeOptions.map((option) => {
                      const Icon = option.icon;
                      const isActive = theme === option.value;
                      return (
                        <button
                          key={option.value}
                          onClick={() =>
                            setTheme(
                              option.value as "light" | "dark" | "system"
                            )
                          }
                          className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                            isActive
                              ? "bg-[--md-sys-color-primary-container] border-[--md-sys-color-primary] text-[--md-sys-color-on-primary-container]"
                              : "bg-[--md-sys-color-surface-container] border-[--md-sys-color-outline-variant] text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high]"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <Icon className="w-5 h-5" />
                            <span className="font-medium">{option.label}</span>
                          </div>
                          {isActive && <Check className="w-5 h-5" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Theme Preview Section */}
          <section id="theme-preview" className="mb-12">
            <SectionHeader title="Theme Preview" />
            <Card>
              <CardContent>
                <div className="space-y-8">
                  <p className="text-[--md-sys-color-on-surface]">
                    Preview how different theme colors appear in your
                    application. These colors automatically adapt based on the
                    selected theme.
                  </p>
                  <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                    {/* Primary Colors */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium text-[--md-sys-color-on-surface]">
                        Primary Colors
                      </h3>
                      <div className="space-y-2">
                        <div className="h-16 rounded bg-[--md-sys-color-primary] flex items-center justify-center text-[--md-sys-color-on-primary]">
                          Primary
                        </div>
                        <div className="h-16 rounded bg-[--md-sys-color-primary-container] flex items-center justify-center text-[--md-sys-color-on-primary-container]">
                          Primary Container
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="h-12 rounded bg-[--md-sys-color-primary-hover] flex items-center justify-center text-[--md-sys-color-on-primary]">
                            Hover
                          </div>
                          <div className="h-12 rounded bg-[--md-sys-color-primary-pressed] flex items-center justify-center text-[--md-sys-color-on-primary]">
                            Pressed
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Surface Colors */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium text-[--md-sys-color-on-surface]">
                        Surface Colors
                      </h3>
                      <div className="space-y-2">
                        <div className="h-16 rounded bg-[--md-sys-color-surface] border border-[--md-sys-color-outline-variant] flex items-center justify-center text-[--md-sys-color-on-surface]">
                          Surface
                        </div>
                        <div className="h-16 rounded bg-[--md-sys-color-surface-container] border border-[--md-sys-color-outline-variant] flex items-center justify-center text-[--md-sys-color-on-surface]">
                          Surface Container
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="h-12 rounded bg-[--md-sys-color-surface-container-high] border border-[--md-sys-color-outline-variant] flex items-center justify-center text-[--md-sys-color-on-surface]">
                            High
                          </div>
                          <div className="h-12 rounded bg-[--md-sys-color-surface-container-low] border border-[--md-sys-color-outline-variant] flex items-center justify-center text-[--md-sys-color-on-surface]">
                            Low
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Basic Setup Section */}
          <section id="basic-setup" className="mb-12">
            <SectionHeader title="Basic Setup" />
            <Card>
              <CardContent>
                <div className="space-y-8">
                  <div>
                    <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                      Complete Setup Instructions
                    </h3>
                    <p className="text-[--md-sys-color-on-surface] mb-6">
                      Follow these steps to set up theming in your React
                      application. This includes all necessary files and
                      configurations.
                    </p>

                    <div className="space-y-6">
                      <div>
                        <h4 className="text-md font-medium text-[--md-sys-color-on-surface] mb-4">
                          Step 1: Install Dependencies
                        </h4>
                        <div className="mb-4 p-3 bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] rounded">
                          <strong>Note:</strong> This code snippet is an
                          implementation example and does not work if
                          copy-pasted directly. You&apos;ll need to adapt
                          imports, dependencies, and integrate with your
                          existing project structure.
                        </div>
                        <CodeBlock
                          language="bash"
                          code={`# Install required dependencies
npm install @types/react @types/react-dom
# or
yarn add @types/react @types/react-dom`}
                        />
                      </div>

                      <div>
                        <h4 className="text-md font-medium text-[--md-sys-color-on-surface] mb-4">
                          Step 2: Create Theme Context
                        </h4>
                        <div className="mb-4 p-3 bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] rounded">
                          <strong>Note:</strong> This code snippet is an
                          implementation example and does not work if
                          copy-pasted directly. You&apos;ll need to adapt
                          imports, dependencies, and integrate with your
                          existing project structure.
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`{/* src/theme/ThemeContext.tsx */}
import React, { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'light' | 'dark' | 'system';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>('system');

  useEffect(() => {
    {/* Get saved theme from localStorage */}
    const savedTheme = localStorage.getItem('theme') as Theme;
    if (savedTheme) {
      setTheme(savedTheme);
    }
  }, []);

  useEffect(() => {
    {/* Save theme to localStorage */}
    localStorage.setItem('theme', theme);
    
    {/* Apply theme to document */}
    const root = document.documentElement;
    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.setAttribute('data-theme', systemTheme);
    } else {
      root.setAttribute('data-theme', theme);
    }
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};`}
                        />
                      </div>

                      <div>
                        <h4 className="text-md font-medium text-[--md-sys-color-on-surface] mb-4">
                          Step 3: Create CSS Variables
                        </h4>
                        <div className="mb-4 p-3 bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] rounded">
                          <strong>Note:</strong> This code snippet is an
                          implementation example and does not work if
                          copy-pasted directly. You&apos;ll need to adapt
                          imports, dependencies, and integrate with your
                          existing project structure.
                        </div>
                        <CodeBlock
                          language="css"
                          code={`/* src/styles/theme.css */
:root {
  /* Light theme colors */
  --md-sys-color-primary: #FF8201;
  --md-sys-color-on-primary: #FFFFFF;
  --md-sys-color-primary-container: #FFDCC3;
  --md-sys-color-on-primary-container: #2B1600;
  --md-sys-color-primary-hover: #E67401;
  --md-sys-color-primary-pressed: #CC6601;
  
  --md-sys-color-secondary: #6CDBBC;
  --md-sys-color-on-secondary: #00382A;
  --md-sys-color-secondary-container: #B8F4E0;
  --md-sys-color-on-secondary-container: #00201A;
  
  --md-sys-color-surface: #FFFFFF;
  --md-sys-color-on-surface: #1C1B1F;
  --md-sys-color-surface-container: #F5F5F5;
  --md-sys-color-on-surface-container: #1C1B1F;
  --md-sys-color-surface-container-high: #EEEEEE;
  --md-sys-color-surface-container-low: #FAFAFA;
  
  --md-sys-color-outline: #79747E;
  --md-sys-color-outline-variant: #CAC4D0;
  
  /* Shape and spacing */
  --md-sys-shape-corner-small: 4px;
  --md-sys-shape-corner-medium: 8px;
  --md-sys-shape-corner-large: 12px;
  
  --md-sys-spacing-1: 4px;
  --md-sys-spacing-2: 8px;
  --md-sys-spacing-3: 12px;
  --md-sys-spacing-4: 16px;
  --md-sys-spacing-6: 24px;
  --md-sys-spacing-8: 32px;
}

[data-theme="dark"] {
  /* Dark theme overrides */
  --md-sys-color-primary: #FFB366;
  --md-sys-color-on-primary: #2B1600;
  --md-sys-color-primary-container: #3D2200;
  --md-sys-color-on-primary-container: #FFDCC3;
  --md-sys-color-primary-hover: #FFC285;
  --md-sys-color-primary-pressed: #FFA347;
  
  --md-sys-color-secondary: #9CDBC4;
  --md-sys-color-on-secondary: #00382A;
  --md-sys-color-secondary-container: #004D3A;
  --md-sys-color-on-secondary-container: #B8F4E0;
  
  --md-sys-color-surface: #1C1B1F;
  --md-sys-color-on-surface: #E6E1E5;
  --md-sys-color-surface-container: #2D2C31;
  --md-sys-color-on-surface-container: #E6E1E5;
  --md-sys-color-surface-container-high: #36343B;
  --md-sys-color-surface-container-low: #252329;
  
  --md-sys-color-outline: #938F99;
  --md-sys-color-outline-variant: #49454F;
}`}
                        />
                      </div>

                      <div>
                        <h4 className="text-md font-medium text-[--md-sys-color-on-surface] mb-4">
                          Step 4: Wrap Your App with ThemeProvider
                        </h4>
                        <div className="mb-4 p-3 bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] rounded">
                          <strong>Note:</strong> This code snippet is an
                          implementation example and does not work if
                          copy-pasted directly. You&apos;ll need to adapt
                          imports, dependencies, and integrate with your
                          existing project structure.
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`{/* src/App.tsx */}
import React from 'react';
import { ThemeProvider } from './theme';
import './styles/theme.css';

function App() {
  return (
    <ThemeProvider>
      <div className="min-h-screen bg-[--md-sys-color-surface] text-[--md-sys-color-on-surface]">
        {/* Your app content */}
        <header className="bg-[--md-sys-color-surface-container] p-[--md-sys-spacing-4]">
          <h1 className="text-2xl font-bold">My App</h1>
        </header>
        
        <main className="p-[--md-sys-spacing-6]">
          <p>Welcome to your themed application!</p>
        </main>
      </div>
    </ThemeProvider>
  );
}

export default App;`}
                        />
                      </div>

                      <div>
                        <h4 className="text-md font-medium text-[--md-sys-color-on-surface] mb-4">
                          Step 5: Use Theme Variables in Components
                        </h4>
                        <div className="mb-4 p-3 bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] rounded">
                          <strong>Note:</strong> This code snippet is an
                          implementation example and does not work if
                          copy-pasted directly. You&apos;ll need to adapt
                          imports, dependencies, and integrate with your
                          existing project structure.
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`{/* src/components/Button.tsx */}
import React from 'react';
import { useTheme } from '../theme';

interface ButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'small' | 'medium' | 'large';
  onClick?: () => void;
}

const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  size = 'medium',
  onClick 
}) => {
  const { theme } = useTheme();

  const baseClasses = 'inline-flex items-center justify-center font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2';
  
  const variantClasses = {
    primary: 'bg-[--md-sys-color-primary] text-[--md-sys-color-on-primary] hover:bg-[--md-sys-color-primary-hover] active:bg-[--md-sys-color-primary-pressed] focus:ring-[--md-sys-color-primary]',
    secondary: 'bg-[--md-sys-color-secondary] text-[--md-sys-color-on-secondary] hover:bg-[--md-sys-color-secondary-container] focus:ring-[--md-sys-color-secondary]',
    outline: 'border border-[--md-sys-color-outline] text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container] focus:ring-[--md-sys-color-outline]'
  };
  
  const sizeClasses = {
    small: 'px-[--md-sys-spacing-2] py-[--md-sys-spacing-1] text-body-small rounded-[--md-sys-shape-corner-small]',
    medium: 'px-[--md-sys-spacing-4] py-[--md-sys-spacing-2] text-body-large rounded-[--md-sys-shape-corner-medium]',
    large: 'px-[--md-sys-spacing-6] py-[--md-sys-spacing-3] text-lg rounded-[--md-sys-shape-corner-large]'
  };

  return (
    <button
      className={\`\${baseClasses} \${variantClasses[variant]} \${sizeClasses[size]}\`}
      onClick={onClick}
    >
      {children}
    </button>
  );
};

export default Button;`}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Custom Theme Section */}
          <section id="custom-theme" className="mb-12">
            <SectionHeader title="Custom Theme" />
            <Card>
              <CardContent>
                <div className="space-y-8">
                  <div>
                    <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                      Creating Custom Themes
                    </h3>
                    <p className="text-[--md-sys-color-on-surface] mb-6">
                      Learn how to create and apply custom themes that match
                      your brand&apos;s visual identity.
                    </p>

                    <div className="space-y-6">
                      <div>
                        <h4 className="text-md font-medium text-[--md-sys-color-on-surface] mb-4">
                          Step 1: Define Custom Theme Colors
                        </h4>
                        <div className="mb-4 p-3 bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] rounded">
                          <strong>Note:</strong> This code snippet is an
                          implementation example and does not work if
                          copy-pasted directly. You&apos;ll need to adapt
                          imports, dependencies, and integrate with your
                          existing project structure.
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`{/* src/theme/customTheme.ts */}
export const customTheme = {
  light: {
    {/* Brand colors */}
    primary: '#0066cc',
    'on-primary': '#ffffff',
    'primary-container': '#cce0ff',
    'on-primary-container': '#001d36',
    'primary-hover': '#0052a3',
    'primary-pressed': '#003d7a',
    
    secondary: '#4caf50',
    'on-secondary': '#ffffff',
    'secondary-container': '#c8e6c9',
    'on-secondary-container': '#1b5e20',
    
    {/* Surface colors */}
    surface: '#ffffff',
    'on-surface': '#1a1a1a',
    'surface-container': '#f5f5f5',
    'on-surface-container': '#1a1a1a',
    'surface-container-high': '#eeeeee',
    'surface-container-low': '#fafafa',
    
    {/* Outline colors */}
    outline: '#757575',
    'outline-variant': '#bdbdbd',
    
    {/* Error colors */}
    error: '#d32f2f',
    'on-error': '#ffffff',
    'error-container': '#ffebee',
    'on-error-container': '#c62828',
    
    {/* Success colors */}
    success: '#388e3c',
    'on-success': '#ffffff',
    'success-container': '#e8f5e8',
    'on-success-container': '#2e7d32',
    
    {/* Warning colors */}
    warning: '#f57c00',
    'on-warning': '#ffffff',
    'warning-container': '#fff3e0',
    'on-warning-container': '#ef6c00'
  },
  dark: {
    {/* Brand colors */}
    primary: '#8bb8ff',
    'on-primary': '#003063',
    'primary-container': '#004890',
    'on-primary-container': '#d5e3ff',
    'primary-hover': '#a8c8ff',
    'primary-pressed': '#6ea8ff',
    
    secondary: '#81c784',
    'on-secondary': '#1b5e20',
    'secondary-container': '#2e7d32',
    'on-secondary-container': '#c8e6c9',
    
    {/* Surface colors */}
    surface: '#121212',
    'on-surface': '#ffffff',
    'surface-container': '#1e1e1e',
    'on-surface-container': '#ffffff',
    'surface-container-high': '#2d2d2d',
    'surface-container-low': '#1a1a1a',
    
    {/* Outline colors */}
    outline: '#9e9e9e',
    'outline-variant': '#424242',
    
    {/* Error colors */}
    error: '#f44336',
    'on-error': '#ffffff',
    'error-container': '#b71c1c',
    'on-error-container': '#ffcdd2',
    
    {/* Success colors */}
    success: '#66bb6a',
    'on-success': '#1b5e20',
    'success-container': '#2e7d32',
    'on-success-container': '#c8e6c9',
    
    {/* Warning colors */}
    warning: '#ff9800',
    'on-warning': '#e65100',
    'warning-container': '#ef6c00',
    'on-warning-container': '#fff3e0'
  }
};`}
                        />
                      </div>

                      <div>
                        <h4 className="text-md font-medium text-[--md-sys-color-on-surface] mb-4">
                          Step 2: Create Theme Utility Functions
                        </h4>
                        <div className="mb-4 p-3 bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] rounded">
                          <strong>Note:</strong> This code snippet is an
                          implementation example and does not work if
                          copy-pasted directly. You&apos;ll need to adapt
                          imports, dependencies, and integrate with your
                          existing project structure.
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`{/* src/theme/themeUtils.ts */}
import { customTheme } from './customTheme';

export const applyCustomTheme = (isDark: boolean) => {
  const theme = isDark ? customTheme.dark : customTheme.light;
  
  {/* Apply all theme variables to document root */}
  Object.entries(theme).forEach(([key, value]) => {
    document.documentElement.style.setProperty(\`--md-sys-color-\${key}\`, value);
  });
};

export const generateThemeCSS = (isDark: boolean) => {
  const theme = isDark ? customTheme.dark : customTheme.light;
  
  let css = isDark ? '[data-theme="dark"] {\n' : ':root {\n';
  
  Object.entries(theme).forEach(([key, value]) => {
    css += \`  --md-sys-color-\${key}: \${value};\n\`;
  });
  
  css += '}';
  return css;
};

export const exportThemeAsCSS = (isDark: boolean) => {
  const css = generateThemeCSS(isDark);
  const blob = new Blob([css], { type: 'text/css' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = isDark ? 'dark-theme.css' : 'light-theme.css';
  link.click();
  
  URL.revokeObjectURL(url);
};`}
                        />
                      </div>

                      <div>
                        <h4 className="text-md font-medium text-[--md-sys-color-on-surface] mb-4">
                          Step 3: Integrate Custom Theme with ThemeProvider
                        </h4>
                        <div className="mb-4 p-3 bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] rounded">
                          <strong>Note:</strong> This code snippet is an
                          implementation example and does not work if
                          copy-pasted directly. You&apos;ll need to adapt
                          imports, dependencies, and integrate with your
                          existing project structure.
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`{/* src/theme/ThemeContext.tsx (Updated) */}
import React, { createContext, useContext, useEffect, useState } from 'react';
import { applyCustomTheme } from './themeUtils';

type Theme = 'light' | 'dark' | 'system' | 'custom-light' | 'custom-dark';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  applyCustomTheme: (isDark: boolean) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>('system');

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as Theme;
    if (savedTheme) {
      setTheme(savedTheme);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('theme', theme);
    
    const root = document.documentElement;
    
    switch (theme) {
      case 'custom-light':
        root.setAttribute('data-theme', 'light');
        applyCustomTheme(false);
        break;
      case 'custom-dark':
        root.setAttribute('data-theme', 'dark');
        applyCustomTheme(true);
        break;
      case 'system':
        const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        root.setAttribute('data-theme', systemTheme);
        break;
      default:
        root.setAttribute('data-theme', theme);
        break;
    }
  }, [theme]);

  const handleApplyCustomTheme = (isDark: boolean) => {
    applyCustomTheme(isDark);
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, applyCustomTheme: handleApplyCustomTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};`}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Advanced Theming Section */}
          <section id="advanced-theming" className="mb-12">
            <SectionHeader title="Advanced Theming" />
            <Card>
              <CardContent>
                <div className="space-y-8">
                  <div>
                    <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                      Advanced Features
                    </h3>
                    <p className="text-[--md-sys-color-on-surface] mb-6">
                      Explore advanced theming features including dynamic theme
                      generation, theme switching animations, and accessibility
                      considerations.
                    </p>

                    <div className="space-y-6">
                      <div>
                        <h4 className="text-md font-medium text-[--md-sys-color-on-surface] mb-4">
                          Theme Switching with Animations
                        </h4>
                        <div className="mb-4 p-3 bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] rounded">
                          <strong>Note:</strong> This code snippet is an
                          implementation example and does not work if
                          copy-pasted directly. You&apos;ll need to adapt
                          imports, dependencies, and integrate with your
                          existing project structure.
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`{/* src/components/ThemeSwitcher.tsx */}
import React from 'react';
import { useTheme } from '../theme';
import { Sun, Moon, Monitor } from 'lucide-react';

const ThemeSwitcher: React.FC = () => {
  const { theme, setTheme } = useTheme();

  const themes = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
    { value: 'system', label: 'System', icon: Monitor },
  ];

  const handleThemeChange = (newTheme: string) => {
    {/* Add transition class for smooth theme switching */}
    document.documentElement.classList.add('theme-transition');
    
    setTheme(newTheme as 'light' | 'dark' | 'system');
    
    {/* Remove transition class after animation completes */}
    setTimeout(() => {
      document.documentElement.classList.remove('theme-transition');
    }, 300);
  };

  return (
    <div className="flex items-center gap-2 p-2 bg-[--md-sys-color-surface-container] rounded">
      {themes.map((themeOption) => {
        const Icon = themeOption.icon;
        const isActive = theme === themeOption.value;
        
        return (
          <button
            key={themeOption.value}
            onClick={() => handleThemeChange(themeOption.value)}
            className={\`
              flex items-center gap-2 px-3 py-2 rounded-md transition-all duration-200
              \${isActive 
                ? 'bg-[--md-sys-color-primary] text-[--md-sys-color-on-primary]' 
                : 'text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high]'
              }
            \`}
            aria-label={\`Switch to \${themeOption.label} theme\`}
          >
            <Icon className="w-4 h-4" />
            <span className="text-body-small font-medium">{themeOption.label}</span>
          </button>
        );
      })}
    </div>
  );
};

export default ThemeSwitcher;`}
                        />
                      </div>

                      <div>
                        <h4 className="text-md font-medium text-[--md-sys-color-on-surface] mb-4">
                          CSS for Smooth Theme Transitions
                        </h4>
                        <div className="mb-4 p-3 bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] rounded">
                          <strong>Note:</strong> This code snippet is an
                          implementation example and does not work if
                          copy-pasted directly. You&apos;ll need to adapt
                          imports, dependencies, and integrate with your
                          existing project structure.
                        </div>
                        <CodeBlock
                          language="css"
                          code={`/* src/styles/theme-transitions.css */
/* Add smooth transitions for theme switching */
* {
  transition: background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease;
}

/* Disable transitions during initial load */
.theme-transition * {
  transition: background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease;
}

/* Optimize transitions for better performance */
.theme-transition {
  transition: none;
}

.theme-transition * {
  transition: background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease;
}

/* Ensure proper contrast during transitions */
.theme-transition [class*="bg-"] {
  transition: background-color 0.3s ease;
}

.theme-transition [class*="text-"] {
  transition: color 0.3s ease;
}

.theme-transition [class*="border-"] {
  transition: border-color 0.3s ease;
}`}
                        />
                      </div>

                      <div>
                        <h4 className="text-md font-medium text-[--md-sys-color-on-surface] mb-4">
                          Accessibility Considerations
                        </h4>
                        <div className="mb-4 p-3 bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] rounded">
                          <strong>Note:</strong> This code snippet is an
                          implementation example and does not work if
                          copy-pasted directly. You&apos;ll need to adapt
                          imports, dependencies, and integrate with your
                          existing project structure.
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`{/* src/hooks/useThemeAccessibility.ts */}
import { useEffect } from 'react';
import { useTheme } from '../theme';

export const useThemeAccessibility = () => {
  const { theme } = useTheme();

  useEffect(() => {
    {/* Announce theme changes to screen readers */}
    const announceThemeChange = () => {
      const announcement = document.createElement('div');
      announcement.setAttribute('aria-live', 'polite');
      announcement.setAttribute('aria-atomic', 'true');
      announcement.className = 'sr-only';
      announcement.textContent = \`Theme changed to \${theme} mode\`;
      
      document.body.appendChild(announcement);
      
      {/* Remove announcement after screen reader processes it */}
      setTimeout(() => {
        document.body.removeChild(announcement);
      }, 1000);
    };

    announceThemeChange();
  }, [theme]);

  {/* Check for reduced motion preference */}
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  {/* Apply reduced motion styles if user prefers it */}
  useEffect(() => {
    if (prefersReducedMotion) {
      document.documentElement.style.setProperty('--transition-duration', '0s');
    } else {
      document.documentElement.style.setProperty('--transition-duration', '0.3s');
    }
  }, [prefersReducedMotion]);

  return { prefersReducedMotion };
};

{/* Add this CSS for screen reader only content */}
const srOnlyStyles = \`
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
\`;

{/* Inject styles */}
const style = document.createElement('style');
style.textContent = srOnlyStyles;
document.head.appendChild(style);`}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <PageNavigation
            previousPage={{
              title: "Notifications",
              path: "/docs/patterns/notifications",
            }}
            nextPage={{
              title: "Variables",
              path: "/docs/customization/variables",
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default Theming;
