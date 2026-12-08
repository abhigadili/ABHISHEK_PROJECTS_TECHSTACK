# ReactorCX Design System

A comprehensive design system for ReactorCX, built to help developers and designers create consistent, accessible, and beautiful interfaces using Material Design 3 principles, TailwindCSS, and custom ReactorCX brand guidelines.

[URL](https://rcx-styleguide.qa.rcx-dev7.lmvi.net/)
---

## 🚀 Project Overview

This application provides:
- **Reusable UI components** and patterns following Material Design 3 (M3)
- **Custom color system** and tokens for ReactorCX branding
- **TailwindCSS utility classes** for rapid development
- **Best practices** for accessibility, theming, and UX
- **Live documentation** for developers and designers

---

## ⚡ Installation & Quick Start

You can get started in two ways:

### 1. Quick Start ZIP (Recommended for Fast Setup)

- Download the pre-configured starter project: [my-app.zip](public/assets/my-app.zip)
- Extract the ZIP and run:

```bash
cd my-app
npm install
```

- Start the development server:

```bash
npm run dev
```

If you encounter any errors while installing the `@lm-org/rds` package, please contact a senior developer for assistance in configuring your `.npmrc` file.

---

### 2. Standard Installation (Manual Setup)

#### **Step 1: Create a New Project**

Create a new React project using Vite:

```bash
npm create vite@latest my-app -- --template react-ts
cd my-app
```

#### **Step 2: Install Dependencies**

Install the required packages:

```bash
npm install @lm-org/rds tailwindcss@3 postcss autoprefixer lucide-react deepmerge @emotion/styled @emotion/react @mui/material
```

If you encounter any errors while installing the `@lm-org/rds` package, please contact a senior developer for assistance in configuring your `.npmrc` file.

#### **Step 3: Configure Tailwind CSS**

Initialize Tailwind CSS:

```bash
npx tailwindcss init -p
```

Overwrite your `tailwind.config.js` with:

```js
/** @type {import('tailwindcss').Config} */
import merge from 'deepmerge';
import libraryConfig from '@lm-org/rds/lib/tailwind.config';

const appConfig = {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  plugins: [],
};

export default merge(libraryConfig, appConfig);
```

#### **Step 4: Import Styles**

- In your `src/App.tsx`, import the RDS and Tailwind styles:

```tsx
import '@lm-org/rds/lib/rds.css';
```

- Overwrite `src/index.css` with:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

- (Optional) Remove default styles by clearing the contents of `src/App.css`.

#### **Step 5: Use the ThemeProvider**

In your `src/App.tsx`, wrap your app with the ThemeProvider:

```tsx
import { Button, TextField, Typography } from '@lm-org/rds';
import '@lm-org/rds/lib/rds.css';
import { ThemeProvider } from '@lm-org/rds';

function App() {
  return (
    <ThemeProvider>
      <div className="flex flex-col items-center justify-center min-h-screen p-8 space-y-4">
        <div className="max-w-md w-full p-6 bg-[--md-sys-color-surface] rounded-lg border border-[--md-sys-color-outline-variant]">
          <Typography variant="headline-large" className="mb-6 text-center">
            Sign In
          </Typography>

          <form className="mt-4 space-y-4">
            <TextField
              id="email"
              label="Email"
              type="email"
              placeholder="Enter your email"
              required
              fullWidth
            />

            <TextField
              id="password"
              label="Password"
              type="password"
              placeholder="Enter your password"
              required
              fullWidth
            />

            <Button type="submit" variant="filled" fullWidth size="medium">
              Sign In
            </Button>
          </form>
        </div>
      </div>
    </ThemeProvider>
  );
}

export default App;
```

---

Once setup is complete, run:

```bash
npm run dev
```

and open your browser to see your app running with the ReactorCX Design System.

---

## 🛠️ Technologies Used
- **React** (v19+)
- **Material-UI (MUI)** for React components
- **TailwindCSS** (v3+)
- **Material Design 3 (M3)** principles
- **Custom CSS variables** for theme tokens
- **Lucide Icons** for consistent iconography

---

## 🎨 ReactorCX Brand Guidelines
- All colors, typography, and spacing are based on the official ReactorCX brand guide.
- Color tokens (e.g., `--md-sys-color-primary`) are defined for both light and dark themes.
- Components and layouts are designed to be accessible and visually consistent with ReactorCX's identity.
- **Do not override brand tokens** unless updating the official brand palette.
- **Styling is done using Tailwind CSS** in accordance with M3 design guidelines.

---
## 📚 Resources
- [Material Design 3](https://m3.material.io/)
- [TailwindCSS](https://tailwindcss.com/)
- [ReactorCX Brand Guide](#) _(internal link or PDF)_

---

## 📝 License
MIT (or your company license) 