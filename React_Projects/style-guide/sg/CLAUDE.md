# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

# 🎯 USING THIS LIBRARY (Start Here)

> Most users are building applications **with** `@lm-org/rds`. This section is for you.

## What is RDS?

**ReactorCX Design System (RDS)** - A React component library (`@lm-org/rds`) that implements Material Design 3 with TailwindCSS and ReactorCX branding. Use it to build consistent, on-brand React applications.

---

## 🚨 CRITICAL RULES - Always Follow These

### Component Imports
```tsx
// ✅ CORRECT - Only import from @lm-org/rds
import { Button, TextField, Card, Typography } from '@lm-org/rds';

// ❌ NEVER DO THIS - Don't import from MUI directly
import { Button } from '@mui/material';  // WRONG!
```

### Styling Rules
```tsx
// ✅ CORRECT - Use built-in variants and Tailwind for layout
<Button variant="filled" color="primary" className="mt-4">
  Submit
</Button>

// ❌ NEVER DO THIS - Don't use sx prop or inline styles
<Button sx={{ backgroundColor: 'red' }}>Submit</Button>  // WRONG!
<Button style={{ color: 'blue' }}>Submit</Button>        // WRONG!

// ❌ NEVER DO THIS - Don't create styled components
const CustomButton = styled(Button)({...});              // WRONG!
```

### What You Can Do
- ✅ Use built-in component **variants**: `filled`, `outlined`, `tonal`, `elevated`, `text`
- ✅ Use built-in **colors**: `primary`, `secondary`, `success`, `error`, `warning`
- ✅ Use **Tailwind classes** for layout, spacing, and positioning
- ✅ Combine RDS components to build features

### What You Cannot Do
- ❌ NEVER import from `@mui/material` or other MUI packages
- ❌ NEVER use `sx` prop or inline `style` attributes
- ❌ NEVER use `styled()` from `@emotion/styled`
- ❌ NEVER override the theme or create custom themes

---

## ⚡ Quick Setup (New Project)

### Step 1: Install Dependencies
```bash
npm create vite@latest my-app -- --template react-ts
cd my-app
npm install @lm-org/rds tailwindcss@3 postcss autoprefixer lucide-react deepmerge @emotion/styled @emotion/react @mui/material
```

**Note:** If `@lm-org/rds` installation fails, contact a senior developer for `.npmrc` configuration.

### Step 2: Configure Tailwind
```bash
npx tailwindcss init -p
```

Update `tailwind.config.js`:
```js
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

### Step 3: Setup Styles
Update `src/index.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### Step 4: Wrap App with ThemeProvider
In `src/App.tsx`:
```tsx
import { ThemeProvider, Button, Typography } from '@lm-org/rds';
import '@lm-org/rds/lib/rds.css';

function App() {
  return (
    <ThemeProvider>
      <div className="min-h-screen p-8">
        <Typography variant="headline-large">Hello RDS</Typography>
        <Button variant="filled" color="primary">Get Started</Button>
      </div>
    </ThemeProvider>
  );
}

export default App;
```

---

## 📚 Component Quick Reference

### Form Controls
- **Button** - `variant: filled | outlined | tonal | text | elevated`
- **TextField** - Text input with label
- **Select** - Dropdown selection
- **Checkbox** - Checkboxes
- **Radio** / **RadioGroup** - Radio buttons
- **Switch** - Toggle switches
- **DatePicker** - Date selection
- **Slider** - Range slider
- **Rating** - Star ratings
- **Autocomplete** - Searchable dropdown

### Display
- **Card** - Container with elevation
- **Typography** - Text with M3 type scale (`variant: headline-large, body-medium, etc.`)
- **Avatar** - User avatars
- **Badge** - Notification badges
- **Chip** - Tags and filters
- **Divider** - Visual separators

### Data Display
- **Table** - Basic tables
- **DataGrid** - Advanced data tables with sorting/filtering
- **List** - List items
- **TreeView** - Hierarchical tree
- **ProgressIndicator** - Loading states (circular/linear)
- **Skeleton** - Loading placeholders

### Navigation
- **AppBar** - Top navigation bar
- **AppNav** - Side navigation
- **AppSwitcher** - Application switcher
- **AppWrapper** - Complete app layout
- **Breadcrumbs** - Breadcrumb navigation
- **Menu** - Dropdown menus
- **Tabs** - Tab navigation
- **Pagination** - Page navigation

### Feedback
- **Alert** - Alerts and notifications
- **Dialog** - Modal dialogs
- **Modal** - Modal overlays
- **Snackbar** - Toast notifications
- **Tooltip** - Hover tooltips
- **Backdrop** - Overlay backdrop

### Layout
- **Box** - Flexible container
- **Container** - Centered container with max-width
- **Paper** - Surface with elevation
- **Fab** - Floating action button
- **SpeedDial** - Floating action menu
- **Stepper** - Step progress indicator

### Other
- **GlobalSearch** - Global search component
- **ThemeProvider** - Theme wrapper (required)

---

## 🎨 Common Patterns

### Pattern 1: Login Form
```tsx
import { Button, TextField, Typography, Card } from '@lm-org/rds';

function LoginForm() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <Card className="w-full max-w-md p-6">
        <Typography variant="headline-large" className="mb-6">
          Sign In
        </Typography>

        <form className="space-y-4">
          <TextField
            id="email"
            label="Email"
            type="email"
            placeholder="you@example.com"
            required
            fullWidth
          />

          <TextField
            id="password"
            label="Password"
            type="password"
            required
            fullWidth
          />

          <Button
            type="submit"
            variant="filled"
            color="primary"
            fullWidth
          >
            Sign In
          </Button>
        </form>
      </Card>
    </div>
  );
}
```

### Pattern 2: Data Table
```tsx
import { DataGrid, Button, Chip } from '@lm-org/rds';

function UsersTable() {
  const columns = [
    { field: 'id', headerName: 'ID', width: 90 },
    { field: 'name', headerName: 'Name', width: 200 },
    { field: 'email', headerName: 'Email', width: 250 },
    {
      field: 'status',
      headerName: 'Status',
      renderCell: (params) => (
        <Chip
          label={params.value}
          color={params.value === 'active' ? 'success' : 'default'}
        />
      )
    },
  ];

  const rows = [
    { id: 1, name: 'John Doe', email: 'john@example.com', status: 'active' },
    // ... more rows
  ];

  return (
    <div className="p-6">
      <DataGrid
        rows={rows}
        columns={columns}
        className="h-[600px]"
      />
    </div>
  );
}
```

### Pattern 3: Dashboard Layout with AppWrapper
```tsx
import {
  AppWrapper,
  Card,
  Typography,
  ProgressIndicator
} from '@lm-org/rds';

function Dashboard() {
  return (
    <AppWrapper
      appName="My App"
      currentApp="dashboard"
      navigationItems={[
        { label: 'Dashboard', path: '/', icon: 'home' },
        { label: 'Users', path: '/users', icon: 'users' },
        { label: 'Settings', path: '/settings', icon: 'settings' },
      ]}
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6">
        <Card className="p-6">
          <Typography variant="title-medium">Total Users</Typography>
          <Typography variant="headline-large" className="mt-2">
            1,234
          </Typography>
        </Card>

        <Card className="p-6">
          <Typography variant="title-medium">Revenue</Typography>
          <Typography variant="headline-large" className="mt-2">
            $45,678
          </Typography>
        </Card>

        <Card className="p-6">
          <Typography variant="title-medium">Active Sessions</Typography>
          <Typography variant="headline-large" className="mt-2">
            89
          </Typography>
        </Card>
      </div>
    </AppWrapper>
  );
}
```

### Pattern 4: Multi-Step Form
```tsx
import {
  Button,
  TextField,
  Stepper,
  Card,
  Typography
} from '@lm-org/rds';
import { useState } from 'react';

function MultiStepForm() {
  const [activeStep, setActiveStep] = useState(0);

  const steps = ['Personal Info', 'Contact', 'Review'];

  return (
    <Card className="max-w-2xl mx-auto p-6">
      <Stepper activeStep={activeStep} steps={steps} className="mb-6" />

      {activeStep === 0 && (
        <div className="space-y-4">
          <TextField label="First Name" fullWidth />
          <TextField label="Last Name" fullWidth />
        </div>
      )}

      {activeStep === 1 && (
        <div className="space-y-4">
          <TextField label="Email" type="email" fullWidth />
          <TextField label="Phone" type="tel" fullWidth />
        </div>
      )}

      {activeStep === 2 && (
        <Typography variant="body-large">
          Review your information...
        </Typography>
      )}

      <div className="flex justify-between mt-6">
        <Button
          variant="outlined"
          onClick={() => setActiveStep(activeStep - 1)}
          disabled={activeStep === 0}
        >
          Back
        </Button>
        <Button
          variant="filled"
          onClick={() => setActiveStep(activeStep + 1)}
        >
          {activeStep === steps.length - 1 ? 'Submit' : 'Next'}
        </Button>
      </div>
    </Card>
  );
}
```

### Pattern 5: Search & Filter
```tsx
import { TextField, Select, Button, Chip } from '@lm-org/rds';
import { useState } from 'react';

function SearchFilters() {
  const [filters, setFilters] = useState({
    search: '',
    status: 'all',
    category: 'all'
  });

  return (
    <div className="space-y-4 p-6">
      <div className="flex gap-4">
        <TextField
          label="Search"
          placeholder="Search users..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          className="flex-1"
        />

        <Select
          label="Status"
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          options={[
            { value: 'all', label: 'All Status' },
            { value: 'active', label: 'Active' },
            { value: 'inactive', label: 'Inactive' },
          ]}
        />

        <Button variant="filled">Search</Button>
      </div>

      {/* Active filters */}
      <div className="flex gap-2">
        {filters.search && (
          <Chip
            label={`Search: ${filters.search}`}
            onDelete={() => setFilters({ ...filters, search: '' })}
          />
        )}
      </div>
    </div>
  );
}
```

---

## 🎨 Styling with Tailwind

RDS components work seamlessly with Tailwind utilities:

```tsx
// Layout & Spacing
<Card className="p-6 m-4 max-w-md">

// Flexbox
<div className="flex items-center justify-between gap-4">

// Grid
<div className="grid grid-cols-1 md:grid-cols-3 gap-6">

// Responsive
<div className="hidden md:block">

// Colors — use rds- prefixed Tailwind utilities (preferred)
<div className="bg-rds-surface text-rds-on-surface border border-rds-outline">

// Or use CSS variable arbitrary-value syntax
<div className="bg-[--md-sys-color-surface] text-[--md-sys-color-on-surface]">
```

### Material Design 3 Color Tokens

All color utility classes use the `rds-` namespace prefix to avoid collisions
when consuming apps merge the library's Tailwind config with their own.

**Preferred — shorthand utilities:**
```tsx
// Backgrounds
className="bg-rds-surface"
className="bg-rds-primary-container"
className="bg-rds-surface-container-high"

// Text
className="text-rds-on-surface"
className="text-rds-primary"
className="text-rds-on-surface-variant"

// Borders
className="border-rds-outline"
className="border-rds-outline-variant"

// Hover / Active states
className="hover:bg-rds-primary-hover"
className="active:bg-rds-primary-pressed"
```

**Alternative — CSS variable arbitrary-value syntax:**
```tsx
className="bg-[--md-sys-color-surface]"
className="text-[--md-sys-color-on-surface]"
className="border-[--md-sys-color-outline]"
```

---

## ⚠️ Common Mistakes & Troubleshooting

### Error: "ThemeProvider is not defined"
**Fix:** Forgot to wrap app with ThemeProvider
```tsx
import { ThemeProvider } from '@lm-org/rds';

<ThemeProvider>
  <App />
</ThemeProvider>
```

### Error: Styles not loading
**Fix:** Forgot to import RDS CSS
```tsx
import '@lm-org/rds/lib/rds.css';  // Add this at the top of App.tsx
```

### Error: Tailwind classes not working
**Fix:** Check your `tailwind.config.js` merges the RDS config
```js
import libraryConfig from '@lm-org/rds/lib/tailwind.config';
export default merge(libraryConfig, appConfig);
```

### Component looks wrong / missing styles
**Checklist:**
1. ✅ Imported `@lm-org/rds/lib/rds.css`
2. ✅ Wrapped app with `<ThemeProvider>`
3. ✅ Using correct variant/color props
4. ✅ Not overriding with `sx` or `style` props

### "I need a component not in RDS"
**Don't create it yourself!** Contact the RDS development team to request the component. Maintaining design system consistency is critical.

---

## 📖 Documentation

Live documentation with examples: https://rcx-styleguide.qa.rcx-dev7.lmvi.net/

---

# 🔧 DEVELOPING THIS LIBRARY

> This section is for contributors working **on** the RDS library itself.

## Repository Context

This repository serves dual purposes:
1. **Library package** (`@lm-org/rds`) - Exported components consumed by downstream applications
2. **Documentation website** - Live examples and guidelines

## Build Commands

### Development
```bash
npm run dev                    # Start dev server for documentation site
```

### Library Building & Publishing
```bash
npm run build:lib              # Build library package to lib/
npm run publish:lib            # Build + version bump + publish + update zip
```

The `publish:lib` command automatically:
1. Builds the library (`build:lib`)
2. Bumps version (patch)
3. Publishes to npm
4. Updates `public/assets/my-app.zip` with new version
5. Auto-commits the zip file

### Testing
```bash
npm test                       # Run Jest unit tests
npm run test:watch             # Watch mode
npm run test:coverage          # Generate coverage report
npm run test:ci                # CI mode with coverage

npm run test:e2e               # Run Playwright E2E tests
npm run test:e2e:ui            # Open Playwright UI
npm run test:e2e:headed        # Run E2E in headed mode
npm run test:e2e:debug         # Debug E2E tests

# Run specific test file
npm test -- Button.test.tsx    # Run specific unit test
npm test -- TextField          # Run all tests matching "TextField"
```

### Linting
```bash
npm run lint                   # Check for linting errors
npm run lint:check             # Enforce max warnings = 0
npm run lint:fix               # Auto-fix issues
npm run lint:fix:check         # Fix and enforce zero warnings
```

### Website Building
```bash
npm run build:web              # Build documentation site to dist/
```

---

## Architecture

### Dual Build System
The project uses separate Vite configurations:

**`vite.config.ts`** - Default config (redirects to vite.web.config.ts)

**`vite.lib.config.ts`** - Library build (`lib/` output)
- Entry: `src/index.ts`
- Outputs: UMD and ES modules with TypeScript definitions
- Copies `tailwind.config.js` to `lib/`
- Excludes zip files from assets
- Handles `import.meta` transformation for MUI packages
- External dependencies: `react`, `react-dom`

**`vite.web.config.ts`** - Documentation site (`dist/` output)
- Entry: `index.html`
- Standard React app build

### Component Structure
```
src/components/common/
├── Button/
│   ├── Button.tsx           # Component implementation
│   ├── index.ts             # Export { Button }
│   └── __tests__/
│       └── Button.test.tsx  # Jest unit tests
├── DataGrid/
├── TextField/
└── ...
```

### Public Exports
All components are exported through `src/index.ts`:
```ts
export * from './theme';  // ThemeProvider, ThemeContext, colors
export * from './components/common/Button';
export * from './components/common/TextField';
// ... etc
```

### Theme System Architecture
- **CSS Variables** - Material Design 3 tokens (e.g., `--md-sys-color-primary`)
- **TailwindCSS** - Extended with M3 color system in `tailwind.config.js`
- **ThemeProvider** - React context for theme management (`src/theme/ThemeContext.tsx`)
- **Base theme** - Defined in `src/theme/theme.ts`

The theme system uses MUI's `createTheme` as a base, then applies M3 color tokens via CSS variables. All components consume these tokens for consistent theming.

### Testing Strategy
- **Unit tests**: Jest + React Testing Library
  - Location: `src/**/__tests__/*.test.tsx`
  - Setup: `src/test/setup.ts` and `src/test/test-utils.tsx`
  - Config: `jest.config.cjs`
  - Run specific test: `npm test -- Button.test.tsx`
  - Coverage excludes: documentation pages, layout components, main.tsx

- **E2E tests**: Playwright
  - Location: `src/**/__tests__/e2e/*.spec.ts` and `tests/e2e/`
  - Config: `playwright.config.ts`
  - Excluded from Jest coverage

---

## Development Workflow

### Adding a New Component

1. **Create component directory**
   ```bash
   mkdir -p src/components/common/NewComponent
   ```

2. **Implement component**
   ```tsx
   // src/components/common/NewComponent/NewComponent.tsx
   import { FC } from 'react';

   export interface NewComponentProps {
     variant?: 'filled' | 'outlined';
     // ... props
   }

   export const NewComponent: FC<NewComponentProps> = (props) => {
     // Implementation using M3 principles
   };
   ```

3. **Create index.ts**
   ```ts
   // src/components/common/NewComponent/index.ts
   export * from './NewComponent';
   ```

4. **Add to main exports**
   ```ts
   // src/index.ts
   export * from './components/common/NewComponent';
   ```

5. **Write tests**
   ```tsx
   // src/components/common/NewComponent/__tests__/NewComponent.test.tsx
   import { render, screen } from '@testing-library/react';
   import { NewComponent } from '../NewComponent';

   describe('NewComponent', () => {
     it('renders correctly', () => {
       render(<NewComponent />);
       // assertions
     });
   });
   ```

6. **Add documentation page** (optional)
   Create page in `src/pages/components/` if needed

### Pre-commit Hooks
Configured via Husky in `.husky/`:
- **commit-msg**: Validates commit message format using commitlint
- **prepare-commit-msg**: Helps format commit messages
- **pre-commit**: Currently disabled, but configured to run:
  - ESLint with `--max-warnings 0` on staged TypeScript files
  - Jest tests for staged test files

---

## Path Aliases
Configured in `tsconfig.json`:
```json
{
  "baseUrl": ".",
  "paths": {
    "@/*": ["src/*"]
  }
}
```

Usage:
```tsx
import { Button } from '@/components/common/Button';
import { useTheme } from '@/hooks/useTheme';
```

---

## Key Dependencies

**Core:**
- React 19.2.4
- MUI v7.3.7 (Material-UI) - Base component library (wrapped and re-exported)
- TailwindCSS v3.4.19 - Utility-first styling
- Emotion - CSS-in-JS (required peer dependency for MUI)

**Build Tools:**
- Vite - Build tool and dev server
- TypeScript - Type safety
- vite-plugin-dts - TypeScript declaration generation

**Testing:**
- Jest - Unit test runner
- React Testing Library - Component testing utilities
- Playwright - E2E testing

**Other:**
- lucide-react - Icon library
- deepmerge - Merging Tailwind configs

---

## Design System Principles

When developing components, follow these principles:

1. **Material Design 3 Compliance**
   - Use M3 color tokens (`--md-sys-color-*`)
   - Follow M3 typography scale
   - Apply M3 elevation and motion guidelines

2. **ReactorCX Branding**
   - Respect brand color overrides
   - Use Inter font family
   - Maintain brand consistency

3. **Accessibility First**
   - WCAG 2.1 AA compliance minimum
   - Proper ARIA attributes
   - Keyboard navigation support
   - Screen reader compatibility

4. **Composability**
   - Components should work well together
   - Avoid tight coupling
   - Support common composition patterns

5. **Performance**
   - Lazy load when appropriate
   - Minimize re-renders
   - Keep bundle size reasonable

---

## Deployment

The `SBI/` directory contains deployment scripts and configuration for internal ReactorCX infrastructure:
- **Jenkinsfile** - CI/CD pipeline configuration
- **build.sh** - Build script
- **deploy.sh** - Deployment script
- **dockerize.sh** - Docker containerization
- Docker and scanner configurations

---

## MCP Server Configuration

This project includes an MCP (Model Context Protocol) server for Playwright integration.

### Playwright MCP Server

**Configuration**: `.mcp.json` (project root)

**Purpose**: Enables AI assistants like Claude Code to:
- Take screenshots of the documentation site
- Analyze UI components visually
- Perform browser automation for testing and debugging

**Usage with Claude Code**:
Once configured, Claude Code can automatically use Playwright for browser tasks:
```
Example: "Take a screenshot of the Button component documentation page"
Example: "Navigate to localhost:5173 and capture the homepage"
```

**Manual Testing**:
```bash
# Verify Playwright is working
npm run test:e2e

# Ensure browsers are installed
npx playwright install chromium
```

**Note**: The MCP server uses `npx @playwright/mcp@latest` and runs on-demand (no installation needed).

---

## Commit Message Guidelines

This project uses **Conventional Commits** with commitlint. See `COMMIT_MESSAGE_GUIDE.md` for details.

Format: `<type>(<scope>): <subject>`

**Types:**
- `feat` - New feature
- `fix` - Bug fix
- `docs` - Documentation
- `style` - Code style/formatting
- `refactor` - Code refactoring
- `test` - Tests
- `chore` - Maintenance tasks

**Examples:**
```bash
feat(Button): add loading state with spinner
fix(TextField): resolve autofocus issue on mount
docs(README): update installation instructions
```

---

## Release Process

See `RELEASE_WORKFLOW.md` and `CHANGELOG_SYSTEM.md` for complete details.

**Quick release:**
```bash
npm run publish:lib
```

This automatically:
1. Builds library
2. Analyzes commits and bumps version (patch)
3. Generates CHANGELOG.md
4. Creates git tag
5. Publishes to npm
6. Updates `my-app.zip`

**Manual control:**
```bash
npm run release:patch       # 1.0.0 -> 1.0.1
npm run release:minor       # 1.0.0 -> 1.1.0
npm run release:major       # 1.0.0 -> 2.0.0
npm run release:dry-run     # Preview changes
```
