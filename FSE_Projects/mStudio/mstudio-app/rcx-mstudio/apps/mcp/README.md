# Member Care Portal - React Conversion

This directory contains the React version of the Member Care Portal, converted from Angular.

## Configuration Files

### Package.json
- Converted from Angular to React with Vite as the build tool
- Replaced Angular-specific dependencies with React equivalents
- Added Material-UI for component library
- Maintained backend dependencies (Express, MongoDB, etc.)

### TypeScript Configuration
- `tsconfig.json`: Main TypeScript configuration for React
- `tsconfig.app.json`: App-specific TypeScript configuration
- `tsconfig.node.json`: Node.js TypeScript configuration for Vite

### Build Configuration
- `vite.config.ts`: Replaces angular.json build configuration
- Configured with React plugin and path aliases
- Includes proxy configuration for API calls
- Optimized for production builds with code splitting

### Development Tools
- `.eslintrc.cjs`: ESLint configuration for React/TypeScript
- `vitest.config.ts`: Testing configuration using Vitest
- `index.html`: Main HTML template with preserved business logic

## Key Changes from Angular

1. **Build Tool**: Angular CLI → Vite
2. **Component Library**: Angular Material → Material-UI
3. **State Management**: Angular Services → React Context/Redux
4. **Routing**: Angular Router → React Router
5. **HTTP Client**: Angular HttpClient → Axios
6. **Testing**: Jasmine/Karma → Vitest

## Scripts

- `npm run dev`: Start development server
- `npm run build`: Build for production
- `npm run test`: Run tests
- `npm run lint`: Run ESLint
