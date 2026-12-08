# TODO - Shared Libraries Integration

**When you return, start here:**

## 🔴 CRITICAL - Must Fix First

### 1. Fix Webpack Module Resolution
**Problem:** Production build fails with "Cannot find module '@rcx-mstudio/shared-*'"

**Solution Options:**

**Option A - Using tsconfig-paths-webpack-plugin (Recommended):**
```bash
npm install --save-dev tsconfig-paths-webpack-plugin
```

Then update `apps/feedx/webpack.config.ts`:
```typescript
const TsconfigPathsPlugin = require('tsconfig-paths-webpack-plugin');

module.exports = {
  // ...
  resolve: {
    plugins: [new TsconfigPathsPlugin({
      configFile: './tsconfig.base.json'
    })]
  }
};
```

**Option B - Manual Alias (Alternative):**
Update `apps/feedx/webpack.config.ts`:
```typescript
const path = require('path');

module.exports = {
  // ...
  resolve: {
    alias: {
      '@rcx-mstudio/shared-auth': path.resolve(__dirname, '../../libs/shared-auth/src/index.ts'),
      '@rcx-mstudio/shared-http': path.resolve(__dirname, '../../libs/shared-http/src/index.ts'),
      '@rcx-mstudio/shared-store': path.resolve(__dirname, '../../libs/shared-store/src/index.ts'),
      '@rcx-mstudio/shared-permissions': path.resolve(__dirname, '../../libs/shared-permissions/src/index.ts'),
      '@rcx-mstudio/shared-utils': path.resolve(__dirname, '../../libs/shared-utils/src/index.ts'),
      '@rcx-mstudio/shared-services': path.resolve(__dirname, '../../libs/shared-services/src/index.ts'),
    }
  }
};
```

**Test:**
```bash
nx build feedx
nx serve feedx
```

---

## 🟡 HIGH PRIORITY - Continue Integration

### 2. Integrate Remaining feedx Services

**Services to Refactor (in order of impact):**

1. **useIntegrations.ts** (~100 lines → ~70 lines)
   - Largest service with most methods
   - High impact on code reduction

2. **usePartners.ts** (~50 lines → ~35 lines)
   - Medium complexity
   - Standard CRUD operations

3. **usePrograms.ts** (~30 lines → ~20 lines)
   - Simple service
   - Good candidate for `createCRUDHook`

4. **useRunHistories.ts** (~25 lines → ~18 lines)
   - Simple read-only service

**Pattern to Follow:**
```typescript
// Before
import { useCallback } from 'react';
import axiosInstance from '../http/axiosInstance';

export const useService = () => {
  const getItems = useCallback(async (params) => {
    const response = await axiosInstance.get('/api/items', { params });
    return response.data;
  }, []);

  return { getItems };
};

// After
import { createServiceHook } from '@rcx-mstudio/shared-services';
import axiosInstance from '../http/axiosInstance';

const serviceMethods = {
  getItems: async (axios, params) => {
    const response = await axios.get('/api/items', { params });
    return response.data;
  },
};

export const useService = createServiceHook(
  { basePath: '/api/items', axiosInstance },
  serviceMethods
);
```

---

## 🟢 MEDIUM PRIORITY - Expand Integration

### 3. Integrate Into earn App

Same pattern as feedx:
- [ ] Integrate shared-utils
- [ ] Integrate shared-permissions
- [ ] Integrate shared-services

### 4. Add More shared-utils Usage

Search for opportunities:
```bash
# Find moment.js usage that could use shared-utils
grep -r "moment(" apps/feedx/src --include="*.ts" --include="*.tsx"

# Find validation that could use shared-utils
grep -r "isValid\|isEmpty\|validate" apps/feedx/src --include="*.ts" --include="*.tsx"
```

---

## 🔵 LOW PRIORITY - Optimization

### 5. Route-Level Permission Guards

Replace manual permission checks with PermissionGuard:

**Before:**
```typescript
const hasPermission = checkPerms({ FX_Integration: ['read'] });
if (!hasPermission) return <Navigate to="/dashboard" />;
return <Component />;
```

**After:**
```typescript
import { PermissionGuard } from '@rcx-mstudio/shared-permissions';

<PermissionGuard
  requiredPermissions={{ FX_Integration: ['read'] }}
  userPermissions={userPermissions}
  fallbackPath="/dashboard"
>
  <Component />
</PermissionGuard>
```

### 6. Documentation & Training

- [ ] Create team migration guide
- [ ] Document common patterns
- [ ] Add troubleshooting guide
- [ ] Create video walkthrough (optional)

---

## Quick Reference

### Build Commands
```bash
# Development
nx serve feedx
nx serve host --devRemotes=feedx

# Production build
nx build feedx
nx build host

# Linting
nx lint feedx
nx lint:fix feedx

# Test all
nx run-many --target=build --all
```

### File Locations
```
Shared Libraries:     libs/shared-*/
feedx Services:       apps/feedx/src/services/
Integration Status:   INTEGRATION_STATUS.md
Documentation:        CLAUDE.md
```

### Quick Stats
- ✅ 6 libraries created (3,500+ lines)
- ✅ 4 services integrated (142 lines saved)
- ⚠️ Build blocked by webpack config
- 🎯 Target: 1,000+ lines reduced total

---

## Session Handoff Notes

**Last Session:** 2025-11-14
**Status:** Phase 1 Complete (library creation + initial integration)
**Blocker:** Webpack module resolution for production builds
**Next Step:** Fix webpack config, then continue service integrations

**What Works:**
- ✅ All 6 shared libraries created and linted
- ✅ feedx development mode (nx serve)
- ✅ 4 services integrated successfully
- ✅ Backward compatibility maintained

**What Needs Work:**
- ⚠️ Production build configuration
- 🔄 6+ more services to integrate
- ⏳ earn app integration
- 📚 Team documentation

**Key Files Modified:**
- `apps/feedx/src/services/useCommonUtilService.ts` (84% reduction)
- `apps/feedx/src/services/utils/useUtils.ts` (62% reduction)
- `apps/feedx/src/services/templates/useTemplates.ts` (21% reduction)
- `apps/feedx/src/services/connections/useConnections.ts` (22% reduction)

**Read These First When Returning:**
1. `INTEGRATION_STATUS.md` - Complete status
2. `TODO.md` (this file) - Action items
3. `CLAUDE.md` - Library documentation

Good luck! 🚀
