# RCX Microstudio - Module Federation Architecture

This repository demonstrates a micro frontend architecture using Webpack Module Federation with Nx workspace. The system is designed to enable independent development and deployment of micro frontends while maintaining fast build times and excellent developer experience.

## Current Architecture

This repo contains a micro frontend system with the following components:

- **Host App** (`apps/host`): The main shell application that loads and orchestrates remote micro frontends
- **FeedX App** (`apps/feedx`): A remote micro frontend application for FeedXChange Portal
- **Shared Components** (`libs/shared-components`): Shared UI components and state management

### Current Remote Apps

- `feedx` - FeedXChange Portal (Port: 4204)
- `earn` - Earnings Management Portal (Port: 4205)

## Benefits of Module Federation

Module federation solves several key problems in large-scale frontend development:

- **Independent Development**: Teams can develop and deploy micro frontends independently
- **Faster Builds**: Only changed remotes need to be rebuilt, others are served from cache
- **Parallel Development**: Multiple teams can work on different micro frontends simultaneously
- **Scalable Architecture**: Easy to add new micro frontends as the system grows

## Authentication Flow

The application implements a secure authentication flow with return URL preservation:

### Features

- **Protected Routes**: All remote apps are protected by authentication guards
- **Return URL Preservation**: Users are redirected to their original intended page after login
- **Token Persistence**: Authentication tokens are stored in localStorage until logout
- **Automatic App Selection**: App switcher automatically selects the correct app based on URL

### How It Works

1. **Unauthenticated Access**: User tries to access protected route → Redirected to `/login?returnUrl=<encoded_url>`
2. **Login Process**: User logs in → Token stored in localStorage → Redirected to original URL
3. **Session Persistence**: Token remains valid until logout or browser session ends
4. **App Selection**: App switcher automatically shows the correct app based on current URL

![Project graph](./readme-assets/graph.png)

## Getting Started

### Prerequisites

1. **Clone the repo**

   ```bash
   git clone <repository-url>
   cd rcx-mstudio
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

## Development

### Running the Application

#### Option 1: Run Host with FeedX in Development Mode

```bash
# Start the host app with FeedX in development mode
nx serve host --devRemotes=feedx
```

This will:

- Build and serve the host app
- Start FeedX in development mode with hot reload
- Enable you to make changes to FeedX and see them reflected immediately

#### Option 2: Run Host with Static FeedX (Faster)

```bash
# Start the host app with FeedX served from cache
nx serve host
```

This will:

- Build FeedX and cache it
- Serve the host app with FeedX loaded from cache
- Faster startup but no hot reload for FeedX

#### Option 3: Run Individual Apps

```bash
# Run only the host app
nx serve host

# Run only FeedX app
nx serve feedx
```

### Development Workflow

For the best development experience:

1. **Working on FeedX**: Use `nx serve host --devRemotes=feedx`
2. **Working on Host**: Use `nx serve host` (FeedX will be served from cache)
3. **Working on Shared Components**: Use `nx serve host --devRemotes=feedx` to see changes in both apps

### Port Configuration

- **Host App**: Port 4200 (default)
- **FeedX App**: Port 4204

## Adding a New Remote App

This section provides step-by-step instructions for adding a new remote micro frontend to the system.

### Step 1: Generate the Remote App

Use Nx to generate a new React application with module federation:

```bash
# Generate a new React remote app with module federation
npx nx generate @nx/react:remote earn --routing --style=css --unitTestRunner=jest --e2eTestRunner=none --host=host --devServerPort=4205
```

### Step 2: Configure Module Federation

1. **Update the remote app's module federation config** (`apps/earn/module-federation.config.js`):

```javascript
module.exports = {
  name: 'earn',
  exposes: {
    './Module': './src/remote-entry.ts',
  },
  shared: (libraryName, sharedConfig) => {
    if (libraryName === 'react') {
      return {
        singleton: true,
        requiredVersion: '19.1.1',
      };
    }
    if (libraryName === 'react-dom') {
      return {
        singleton: true,
        requiredVersion: '19.1.1',
      };
    }
    if (libraryName === '@mui/material') {
      return {
        singleton: true,
        requiredVersion: '7.2.0',
      };
    }
    if (libraryName === 'react-router-dom') {
      return {
        singleton: true,
        requiredVersion: '7.7.1',
      };
    }
    if (libraryName === '@lm-org/rds') {
      return {
        singleton: true,
        requiredVersion: '1.0.99',
      };
    }
    return false;
  },
};
```

2. **Update the project.json** of the newly created app to set the correct port:

```json
{
  "serve": {
    "executor": "@nx/react:module-federation-dev-server",
    "options": {
      "buildTarget": "earn:build",
      "hmr": true,
      "port": 4205
    }
  }
}
```

### Step 3: Add Routes for the New App

1. **Update the host app's routing** (`apps/host/src/app/components/MainContent.tsx`):

```typescript
import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthGuard } from '@rcx-mstudio/shared-components';
import { Login } from '../pages/Login';

const FeedX = React.lazy(() => import('feedx/Module'));
const Earn = React.lazy(() => import('earn/Module'));

const FeedXWrapper: React.FC = () => {
  return (
    <React.Suspense fallback={<div>Loading FeedX...</div>}>
      <FeedX />
    </React.Suspense>
  );
};

const MyNewAppWrapper: React.FC = () => {
  return (
    <React.Suspense fallback={<div>Loading My New App...</div>}>
      <MyNewApp />
    </React.Suspense>
  );
};

export const MainContent: React.FC = () => {
  return (
    <Routes>
      {/* Login Route - Public */}
      <Route path="/login" element={<Login />} />

      {/* Default Route - Redirect to dashboard if authenticated */}
      <Route path="/" element={<Navigate to="/feedx/dashboard" />} />

      {/* FeedX Routes - Let feedx handle its own routing */}
      <Route
        path="/feedx/*"
        element={
          <AuthGuard>
            <FeedXWrapper />
          </AuthGuard>
        }
      />

      {/* Earn Routes - Let earn handle its own routing */}
      <Route
        path="/earn/*"
        element={
          <AuthGuard>
            <EarnWrapper />
          </AuthGuard>
        }
      />
    </Routes>
  );
};
```

### Step 4: Import the App in the Host App

1. **Update module federation config** (`apps/host/module-federation.config.js`):

```javascript
module.exports = {
  name: 'host',
  remotes: ['feedx', 'earn'],
  shared: (libraryName, sharedConfig) => {
    // ... existing shared configuration
  },
};
```

2. **Update webpack production config** (`apps/host/webpack.config.prod.js`):

```javascript
const withModuleFederation = require('@nx/react/module-federation');
const moduleFederationConfig = require('./module-federation.config');

module.exports = withModuleFederation({
  ...moduleFederationConfig,
  remotes: [
    ['feedx', '/feedx/'],
    ['earn', '/earn/'],
  ],
});
```

**Important**: This step is crucial for production builds. Without adding the new remote to the production webpack config, the build will fail with "Module not found" errors when trying to resolve the remote module.

3. **Add TypeScript declarations** (`apps/host/src/remotes.d.ts`):

```typescript
// Declare your remote Modules here
declare module 'feedx/Module';
declare module 'earn/Module';
```

### Step 5: Add App to Navigation

1. **Update app configuration** (`apps/host/src/app/app.tsx`):

```typescript
export const appOptions = [
  {
    id: 'feedx',
    name: 'FeedX',
    description: 'FeedXChange Portal',
    icon: <Database className="w-6 h-6" />,
    isRemote: true,
    status: 'active' as const,
    defaultPath: '/feedx/dashboard',
    navigationItems: [
      // ... existing navigation items
    ],
  },
  {
    id: 'earn',
    name: 'Earn',
    description: 'Earnings Management Portal',
    icon: <DollarSign className="w-6 h-6" />,
    isRemote: true,
    status: 'active' as const,
    defaultPath: '/earn/dashboard',
    navigationItems: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        description: 'Earn Dashboard',
        icon: LayoutDashboard,
        path: '/earn/dashboard',
      },
      {
        id: 'earnings',
        label: 'Earnings',
        description: 'Manage earnings',
        icon: DollarSign,
        path: '/earn/earnings',
      },
      {
        id: 'reports',
        label: 'Reports',
        description: 'View reports',
        icon: FileText,
        path: '/earn/reports',
      },
    ],
  },
];
```

### Step 6: Update Default App Selection

Update the default app selection logic in `apps/host/src/app/app.tsx`:

```typescript
React.useEffect(() => {
  if (!selectedApp) {
    const path = location.pathname;
    let defaultApp = 'feedx';

    if (path.startsWith('/earn')) {
      defaultApp = 'earn';
    } else if (path.startsWith('/feedx')) {
      defaultApp = 'feedx';
    }

    dispatch(setSelectedApp(defaultApp));
  }
}, [selectedApp, location.pathname, dispatch]);
```

## Building in CI

Using this approach improves the CI performance for two reasons:

- Most PRs will only rebuild a few remotes, not all of them, and the remaining will be retrieved from the cache.
- Every remote can be built on a separate machine, in parallel. So even PRs that change most/all remotes will get significantly faster.

This repo enables Nx Cloud's distributed tasks execution. For example this is what is going to happen if you say change every single lib in the repo.

One of the agents will start building `shared-components`. While the components are being built, no remotes can be built cause they consume `shared-components` from its dist folder. So other agents will start running unit tests and lint checks. When `shared-components` is built, one agent will start building the about remote, another one will start on cart, etc. When all the remotes are build, some agent is going to build the host, which then can be deployed or used for e2e tests. Note all of this happens transparently without your having to configure anything.

As a result, the worst case scenario build time is: `buildOf(shared-components) + buildOf(slowest remote) + buildOf(host)` which in practice ends up being significantly faster than building the whole system (often 3-4 times faster). The average build time (where components haven't changed) gets even faster: `buildOf(average remote) + buildOf(host)`.

## E2E tests

As you can see in the project graph above, there are four e2e test projects in the repo: one for each remote and one for the host. Having a suite per remote allows us to distribute e2e tests across machines to make them faster and only to run the suites that could be affected by a PR.

Because of Nx Cloud's caching, every e2e test suite isn't going to rebuild the system from scratch. Instead will get it from the cache.

## Read More

- [Read this guide about module federation and faster builds](https://nx.dev/module-federation/faster-builds)

## Serving a local build

After running npm run build, each application is compiled into its own directory under the dist/apps folder. All remote applications need to be served at the same time so the host can load them dynamically.

According to the remote configuration, each remote app must run on its assigned port. The host application can be served from any port and made accessible to the browser. When the host is loaded, it fetches the remoteEntry.js files for each remote from the corresponding running apps.

Example remote configuration:

serve the apps with http-server `npm i -g http-server`

```bash
# Serve the built applications
http-server dist/apps/host -p 8080
http-server dist/apps/feedx -p 4204 --cors
http-server dist/apps/earn -p 4205 --cors
```
