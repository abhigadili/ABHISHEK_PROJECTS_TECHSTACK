# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

RCX Microstudio is a micro frontend architecture using Webpack Module Federation with Nx workspace (v16.6.0). The system enables independent development and deployment of micro frontends while maintaining fast build times.

## Core Architecture

### Module Federation Structure

- **Host App** (`apps/host`): Shell application that orchestrates remote micro frontends (Port: 4200)
- **Remote Apps**:
  - `feedx` - FeedXChange Portal (Port: 4204)
  - `earn` - Earnings Management Portal (Port: 4205)
- **Shared Libraries**:
  - `libs/shared-components`: Redux store (appSlice, authSlice), AuthGuard wrapper, and shared utilities
  - `libs/shared-auth`: Authentication hooks (useAuth), token utilities, auth types, and base AuthGuard component
  - `libs/shared-http`: HTTP client factory with axios, request/response interceptors, and loader integration
  - `libs/shared-store`: Redux store factory with redux-persist integration, middleware configuration, and type utilities
  - `libs/shared-permissions`: Permission checking utilities, RBAC hooks, PermissionGuard component, and caching
  - `libs/shared-utils`: Common utility functions for dates, strings, validation, objects, arrays, and duration calculations
  - `libs/shared-services`: Service hook factories, CRUD utilities, API helpers, and request builders

### Key Architectural Patterns

**Module Federation Configuration**: Each remote app exposes a `./Module` entry point via `module-federation.config.js`. The host app imports remotes dynamically using React.lazy(). All apps share singleton instances of React, React Router, MUI, and @lm-org/rds to prevent version conflicts.

**Authentication Flow**: Protected routes use AuthGuard from shared-components. Authentication state is managed via Redux in shared-components (authSlice, appSlice). Return URL preservation ensures users are redirected after login. The host app's MainContent.tsx wraps remote routes with AuthGuard.

**State Management**: Redux Toolkit (@reduxjs/toolkit) is used for global state. The shared-components library exports the Redux store, hooks (useAppDispatch, useAppSelector), and slices. Remote apps import these from `@rcx-mstudio/shared-components`.

**Routing**: Host app uses React Router v7.7.1 to define top-level routes (/feedx/*, /earn/*). Each remote app handles its own sub-routing internally. App switcher in host automatically selects correct app based on current URL path.

**Production Builds**: Production webpack config (`webpack.config.prod.js`) differs from development. When adding new remotes, MUST update `apps/host/webpack.config.prod.js` with the remote mapping (e.g., `['earn', '/earn/']`) or production builds will fail.

## Common Commands

### Development

```bash
# Start host with FeedX in hot-reload mode (use when working on feedx)
nx serve host --devRemotes=feedx

# Start host with cached remotes (faster, use when working on host only)
nx serve host

# Run individual apps
nx serve feedx
nx serve earn
```

### Building

```bash
# Build specific app
nx build host
nx build feedx

# Build all apps
nx run-many --target=build --all
```

### Testing

```bash
# Run tests for specific app
nx test host
nx test feedx
nx test shared-components

# Run all tests
nx run-many --target=test --all
```

### Linting

```bash
# Lint specific app
nx lint host
nx lint:fix feedx

# Lint all apps
npm run lint:all
npm run lint:fix:all

# Format code
npm run format
npm run format:check
```

### Serving Production Builds

After building, serve each app on its designated port:

```bash
# Install http-server globally if not already installed
npm i -g http-server

# Serve built applications
http-server dist/apps/host -p 8080
http-server dist/apps/feedx -p 4204 --cors
http-server dist/apps/earn -p 4205 --cors
```

## Adding a New Remote App

1. **Generate the app**: `npx nx generate @nx/react:remote <name> --routing --style=css --unitTestRunner=jest --e2eTestRunner=none --host=host --devServerPort=<port>`

2. **Configure Module Federation** (`apps/<name>/module-federation.config.js`):
   - Set exposes: `{ './Module': './src/remote-entry.ts' }`
   - Add shared dependencies (react, react-dom, @mui/material, react-router-dom, @lm-org/rds) with singleton: true

3. **Update Host App**:
   - Add remote to `apps/host/module-federation.config.js` remotes array
   - **CRITICAL**: Add remote to `apps/host/webpack.config.prod.js` remotes array as `['<name>', '/<name>/']`
   - Add TypeScript declaration in `apps/host/src/remotes.d.ts`: `declare module '<name>/Module'`
   - Import and lazy-load in `apps/host/src/app/components/MainContent.tsx`
   - Add route with AuthGuard wrapper: `<Route path="/<name>/*" element={<AuthGuard><AppWrapper /></AuthGuard>} />`

4. **Add to Navigation**:
   - Update `appOptions` in `apps/host/src/app/app.tsx` with app metadata and navigationItems
   - Update default app selection logic to handle new path prefix

5. **Update implicit dependencies** in `apps/host/project.json` to include new remote

## Development Notes

### TypeScript Path Aliases
- `@rcx-mstudio/shared-components` → `libs/shared-components/src/index.ts`
- `@rcx-mstudio/shared-auth` → `libs/shared-auth/src/index.ts`
- `@rcx-mstudio/shared-http` → `libs/shared-http/src/index.ts`
- `@rcx-mstudio/shared-store` → `libs/shared-store/src/index.ts`
- `@rcx-mstudio/shared-permissions` → `libs/shared-permissions/src/index.ts`
- `@rcx-mstudio/shared-utils` → `libs/shared-utils/src/index.ts`
- `@rcx-mstudio/shared-services` → `libs/shared-services/src/index.ts`

### Shared Auth Library
The `shared-auth` library provides reusable authentication functionality:
- **useAuth hook**: Configurable authentication hook used by both feedx and earn
- **Token utilities**: Functions for managing auth tokens, user data, and session storage
- **AuthGuard component**: Base protected route component
- **Auth types**: TypeScript interfaces for authentication-related data

Remote apps should use `useAuth` from their local services (e.g., `feedx/src/services/auth/useAuth.ts`), which wraps the shared-auth hook with app-specific configuration.

### Shared HTTP Library
The `shared-http` library provides a configurable axios client factory:
- **createHttpClient**: Factory function that creates axios instances with built-in interceptors
- **Request interceptors**: Automatic token injection, loader management, locale/timezone params
- **Response interceptors**: Error handling, unauthorized detection, loader cleanup
- **URL utilities**: Helper functions for base URL resolution (gateway routing)

Example usage in apps:
```typescript
import { createHttpClient } from '@rcx-mstudio/shared-http';

const { instance } = createHttpClient({
  getToken: () => sessionStorage.getItem('token'),
  loaderState: globalLoaderState,
  unauthorizedErrorCodes: [1005, 1008, 1009, 1010],
});
```

### Shared Store Library
The `shared-store` library provides Redux store configuration utilities:
- **createReduxStore**: Factory function for creating Redux stores with optional persistence
- **Persistence utilities**: Helper functions for configuring redux-persist per slice
- **Middleware configuration**: Automatic serializable check configuration for redux-persist
- **Type utilities**: Helper functions for extracting typed store types

Example usage:
```typescript
import { createReduxStore } from '@rcx-mstudio/shared-store';

const { store, persistor } = createReduxStore({
  reducer: { auth: authReducer, user: userReducer },
  enablePersist: true,
  persistConfigs: {
    auth: { key: 'auth', whitelist: ['isAuthenticated', 'token'] },
    user: { key: 'user', whitelist: ['profile'] },
  },
  storeId: 'myApp',
  devTools: true,
});
```

Features:
- Automatic redux-persist configuration with per-slice whitelist/blacklist
- Built-in middleware for serializable checks
- Redux DevTools integration with custom naming
- TypeScript support for RootState and AppDispatch
- Reusable across all apps for consistent Redux setup

### Shared Permissions Library
The `shared-permissions` library provides role-based access control (RBAC) utilities:
- **usePermissions hook**: Comprehensive hook for checking user permissions with caching
- **Permission utilities**: Functions like `checkPermissions`, `hasPermission`, `getAllowedActions`
- **PermissionGuard component**: Route-level permission protection
- **PermissionProvider**: Context provider for app-wide permission management
- **Caching**: Built-in permission check caching with configurable TTL

Example usage:
```typescript
import { usePermissions, PermissionGuard } from '@rcx-mstudio/shared-permissions';

// In a component
const { checkPerms, isAllowed, hasAccess } = usePermissions({
  permissions: userPermissions,
  fetchPermissions: async () => await api.getUserPermissions(),
  enableCache: true,
});

// Synchronous check
if (checkPerms({ FX_Integration: ['read'] })) {
  // User has permission
}

// Async check with auto-fetch
const allowed = await isAllowed({ FX_Integration: ['create'] });

// Guard a route
<PermissionGuard
  requiredPermissions={{ FX_Integration: ['read', 'update'] }}
  userPermissions={currentUserPermissions}
>
  <ProtectedContent />
</PermissionGuard>
```

Features:
- Flexible permission structure supporting resource-action model
- Automatic permission fetching with fallback
- LRU cache with configurable TTL for performance
- Detailed permission check results showing missing permissions
- Support for OR logic with `checkAnyPermission`
- Context-based permission management

### Shared Utils Library
The `shared-utils` library provides common utility functions organized by category:

**Date & Time Utilities** (`date.utils.ts`):
- `formatDateTime`, `formatDate`, `formatTime` - Format dates with moment.js
- `parseDate`, `isValidDate` - Parse and validate dates
- `getRelativeTime` - Get relative time strings ("2 hours ago")
- `getDateDifference`, `isBetween` - Date comparisons and calculations
- `addTime`, `subtractTime` - Date arithmetic
- `startOf`, `endOf` - Get start/end of time periods

**Duration Utilities** (`duration.utils.ts`):
- `calculateDuration`, `calculateDurationInSeconds` - Time difference calculations
- `formatDuration` - Convert seconds to human-readable format (e.g., "2h 30m 15s")
- `parseDuration` - Parse duration strings back to seconds
- Time unit conversions: `msToSeconds`, `minutesToSeconds`, `hoursToSeconds`

**String Utilities** (`string.utils.ts`):
- Case conversion: `capitalize`, `camelCase`, `snakeCase`, `kebabCase`, `pascalCase`
- `truncate` - Limit string length with suffix
- `slugify` - Create URL-friendly slugs
- `maskString` - Mask sensitive data (e.g., credit cards)
- `getInitials` - Extract initials from names
- `normalizeWhitespace`, `removeWhitespace` - Whitespace handling
- `escapeHtml`, `unescapeHtml` - HTML entity encoding
- `wordCount`, `isPalindrome` - String analysis

**Validation Utilities** (`validation.utils.ts`):
- `isEmpty`, `isNotEmpty` - Check for empty values
- Format validators: `isEmail`, `isURL`, `isPhone`, `isIPv4`, `isHexColor`
- Type validators: `isNumeric`, `isAlpha`, `isAlphanumeric`, `isJSON`, `isDate`
- `isCreditCard` - Luhn algorithm validation
- `validatePassword` - Password strength validation with custom rules
- `isValidLength`, `isInRange` - Length and range validation
- `createDuplicateNameValidator` - Factory for duplicate name checking

**Object & Array Utilities** (`object.utils.ts`):
- `isEqualObjects` - Deep equality comparison
- `deepClone`, `deepMerge` - Deep object operations
- `getNestedValue`, `setNestedValue` - Access nested properties by path
- `omit`, `pick` - Select object properties
- `removeEmptyFields` - Clean up objects
- Array operations: `groupBy`, `sortBy`, `unique`, `flatten`, `chunk`
- Set operations: `difference`, `intersection`
- Math operations: `sum`, `average`, `min`, `max`
- `shuffle`, `sample` - Random array operations

Example usage:
```typescript
import {
  formatDateTime,
  calculateDuration,
  isEmail,
  groupBy
} from '@rcx-mstudio/shared-utils';

// Format a date
const formatted = formatDateTime(new Date()); // "Jan 15, 2024 10:30 AM"

// Calculate duration
const duration = calculateDuration(startTime, endTime); // "2h 30m 15s"

// Validate email
if (isEmail(userInput)) {
  // Valid email
}

// Group array
const usersByRole = groupBy(users, 'role');
```

All utilities handle edge cases (null, undefined, empty values) gracefully and include comprehensive JSDoc documentation.

### Shared Services Library
The `shared-services` library provides factories and utilities for creating API service hooks with consistent patterns:

**CRUD Service Factory** (`createCRUDService`):
- Automatic CRUD operations: list, get, create, update, delete
- Configurable endpoints and HTTP methods (PATCH vs PUT)
- Query parameter builders for filtering, sorting, pagination
- Custom headers and request configuration support

**CRUD Hook Factory** (`createCRUDHook`):
- Creates React hooks with useCallback-wrapped methods
- Automatic memoization for performance
- Direct drop-in replacement for manual service hooks

**Service Hook Factory** (`createServiceHook`):
- Wraps custom service methods with useCallback
- Flexible configuration for any service pattern
- Supports custom request builders

**API Utilities** (`api.utils.ts`):
- Request helpers: `getRequest`, `postRequest`, `putRequest`, `patchRequest`, `deleteRequest`
- Query builders: `buildQueryParams`, `buildPath`
- Response handlers: `extractResponseData`, `handleApiError`
- Config merging and validation

**Service Utilities** (`service.utils.ts`):
- URL building: `createUrl`, `appendQuery`
- Query helpers: `createQueryString`, `createPopulateString`
- Pagination: `createPaginationParams`
- Request patterns: `retryRequest`, `batchRequests`, `debounceRequest`, `throttleRequest`
- Error parsing: `parseErrorMessage`, `isNetworkError`, `isAuthError`

Example - Creating a CRUD hook:
```typescript
import { createCRUDHook } from '@rcx-mstudio/shared-services';
import axiosInstance from './axiosInstance';

// Create the hook in one line
export const useUsers = createCRUDHook({
  basePath: '/api/users',
  axiosInstance,
});

// Use in component
function UsersComponent() {
  const { list, get, create, update, deleteItem } = useUsers();

  const loadUsers = async () => {
    const users = await list({ limit: 10, sort: { name: 1 } });
  };

  return <div>...</div>;
}
```

Example - Creating a custom service hook:
```typescript
import { createServiceHook } from '@rcx-mstudio/shared-services';
import axiosInstance from './axiosInstance';

const integrationMethods = {
  getList: async (axios, params) => {
    const response = await axios.get('/api/integrations', { params });
    return response.data;
  },
  publish: async (axios, id) => {
    const response = await axios.post(`/api/integrations/publish/${id}`);
    return response.data;
  },
  pause: async (axios, id) => {
    const response = await axios.post(`/api/integrations/pause/${id}`);
    return response.data;
  },
};

export const useIntegrations = createServiceHook(
  { basePath: '/api/integrations', axiosInstance },
  integrationMethods
);

// Use in component
const { getList, publish, pause } = useIntegrations();
```

Features:
- Consistent API patterns across all services
- Automatic request/response handling
- Type-safe with TypeScript generics
- React hooks best practices (useCallback, useMemo)
- Reduces boilerplate by 70%+ for service hooks
- Query parameter standardization (query, populate, select, sort, limit, skip)
- Built-in retry, batching, debouncing, and throttling utilities

### Other Notes
- Package manager: npm (see .npmrc)
- Nx Cloud is enabled for distributed task execution and caching
- Husky pre-commit hooks run lint-staged for formatting
- Environment-specific configs use file replacement (environment.ts → environment.prod.ts in production)
