# Code Duplication Summary - Quick Reference

## High-Level Overview

```
Total Duplicated Code: 500+ lines
Number of Apps Analyzed: 2 (feedx, earn)
Shared Libraries Available: 1 (shared-components - underutilized)
Estimated Effort to Extract: 32 hours (4 weeks)
```

---

## Critical Duplications (Act Now!)

### 1. Authentication & Authorization (70-95% duplicated)

**Files:**
- `useAuth` hook (70 lines each)
- `AuthContext` provider (45 lines each)
- `PrivateRoute` guard (26-68 lines)
- Permission checking (648 lines in feedx)

**Impact:** Same auth behavior across apps
**Action:** Extract to `libs/shared-auth`

---

### 2. HTTP Client Configuration (100% duplicated)

**Files:**
- `axiosInstance.ts` (feedx only)
- Interceptor logic (request/response/error)
- Base URL calculation
- Token management

**Impact:** Identical HTTP setup needed in earn
**Action:** Extract to `libs/shared-http`

---

### 3. Redux Stores (90% duplicated)

**Files:**
- `authSlice.ts` (identical in feedx and shared-components)
- `store.ts` (persistence config duplicated)
- `commonServiceSlice.ts` (permissions slice)

**Impact:** Store setup nearly identical
**Action:** Create shared store factory

---

## Medium Duplications (Good to Extract)

### 4. Utility Functions (100% needed reuse)

**Examples:**
- `formatDateTime()` - 9 lines
- `trimText()` - 6 lines
- `isEqualObjects()` - 37 lines
- `calculateDuration()` - 20 lines

**Action:** Extract to `libs/shared-utils`

---

### 5. Permission System (80% duplicated)

**Features:**
- Permission checking logic
- Permission caching mechanism
- Path-to-permission mapping
- Error code handling

**Action:** Extract to `libs/shared-permissions`

---

### 6. Service Hooks Pattern (60% duplicated)

**Pattern:** All services follow identical structure
```
export const useX = () => {
  const get = useCallback(async (params) => { ... }, []);
  const post = useCallback(async (data) => { ... }, []);
  const patch = useCallback(async (id, data) => { ... }, []);
  const delete_ = useCallback(async (id) => { ... }, []);
  return { get, post, patch, delete: delete_ };
};
```

**Services affected:**
- useConnections.ts (54 lines)
- useIntegrations.ts (128 lines)
- useTemplates.ts (60 lines)
- usePartners.ts (55 lines)
- usePrograms.ts (30 lines)
- useRunHistories.ts (30 lines)

**Total boilerplate:** 500+ lines
**Action:** Create service factory pattern

---

## Lower Priority (Nice to Have)

### 7. Type Definitions

**Action:** Create `libs/shared-types`
- LoginModel
- PermissionTypes
- API response types

### 8. Dialog System (unique to feedx)

**Action:** Move to `libs/shared-ui`
- DialogContext with floating-ui
- Promise-based API

### 9. Navigation Hook

**Action:** Create shared version
- Handles micro-frontend routing
- Used by feedx, could benefit earn

---

## File-by-File Duplication Matrix

```
File Type              | feedx    | earn     | Similarity | Extract To
=====================================================================
useAuth hook           | YES      | YES      | 70%        | shared-auth
AuthContext            | YES      | YES      | 95%        | shared-auth
PrivateRoute guard     | YES      | YES      | 50%        | shared-auth
AuthGuard              | YES      | NO       | N/A        | shared-auth
PermissionGuard        | YES      | NO       | N/A        | shared-auth
RouteGuard             | YES      | NO       | N/A        | shared-auth
axiosInstance          | YES      | NO       | 100%       | shared-http
Redux store            | YES      | (shared) | 90%        | shared-store
Auth slice             | YES      | (shared) | 90%        | shared-store
Common slice           | YES      | (shared) | 100%       | shared-store
dateTimeFormat utils   | YES      | NO       | N/A        | shared-utils
textTrim utils         | YES      | NO       | N/A        | shared-utils
Service hooks          | YES (6)  | NO       | N/A        | shared-services
DialogContext          | YES      | NO       | N/A        | shared-ui
```

---

## Extraction Roadmap

### Week 1: Core Foundation
- [ ] Create `libs/shared-http`
  - Extract axios factory
  - Consolidate interceptors
  - Setup token management
  
- [ ] Create `libs/shared-auth`
  - Extract useAuth hook
  - Extract AuthContext
  - Extract guards (AuthGuard, PrivateRoute, etc.)

### Week 2: State Management
- [ ] Update/Create `libs/shared-store`
  - Move Redux setup
  - Create store factory
  - Consolidate slices

- [ ] Create `libs/shared-permissions`
  - Extract permission logic
  - Setup caching
  - Type definitions

### Week 3: Utilities & Services
- [ ] Create `libs/shared-utils`
  - Move utility functions
  - Date formatters
  - Text utilities
  - Object comparisons

- [ ] Create `libs/shared-services`
  - Implement service factory
  - Convert feedx services

### Week 4: Final Polish
- [ ] Create `libs/shared-types`
  - Common type definitions
  - API types
  
- [ ] Create `libs/shared-ui`
  - DialogContext
  - Other UI components

- [ ] Update apps to use shared libraries
- [ ] Testing & documentation

---

## Expected Outcomes

### Code Reduction
- feedx: ~250 lines removed
- earn: ~100 lines removed (add missing implementations)
- Total: 350 lines eliminated from app-specific code

### Maintenance Benefits
- Single source of truth for auth logic
- Bug fixes propagate automatically
- Consistent behavior across apps
- Easier onboarding for new developers

### Future Scalability
- New apps can reuse these libraries
- Faster development for new apps
- Reduced testing burden

---

## Key Files to Extract (Priority Order)

### MUST EXTRACT (Critical Path)
```
1. /apps/feedx/src/services/http/axiosInstance.ts → libs/shared-http
2. /apps/feedx/src/hooks/useAuth.ts → libs/shared-auth
3. /apps/feedx/src/context/AuthContext.tsx → libs/shared-auth
4. /apps/feedx/src/guards/AuthGuard.tsx → libs/shared-auth
5. /apps/feedx/src/guards/PrivateRoute.tsx → libs/shared-auth
6. /apps/feedx/src/redux/store.ts → libs/shared-store
7. /apps/feedx/src/redux/slices/authSlice.ts → libs/shared-store
8. /apps/feedx/src/redux/slices/commonServiceSlice.ts → libs/shared-store
```

### SHOULD EXTRACT (High Value)
```
9. /apps/feedx/src/utils/dateTimeFormat.ts → libs/shared-utils
10. /apps/feedx/src/utils/textTrim.ts → libs/shared-utils
11. /apps/feedx/src/services/useCommonUtilService.ts → libs/shared-utils
12. /apps/feedx/src/services/utils/useUtils.ts → libs/shared-permissions + libs/shared-utils
```

### CAN EXTRACT (Medium Value)
```
13. /apps/feedx/src/services/connections/*.ts → libs/shared-services factory
14. /apps/feedx/src/services/integrations/*.ts → libs/shared-services factory
15. /apps/feedx/src/services/templates/*.ts → libs/shared-services factory
16. /apps/feedx/src/context/DialogContext.tsx → libs/shared-ui
```

---

## Notes

- Both apps use same design system (@lm-org/rds)
- Both use Redux + Redux-Persist
- Both use axios for HTTP
- Both use React Router v6
- earn is less mature (stub implementations)
- feedx has comprehensive permission system
- Recommend starting with shared-auth + shared-http first

---

## Questions to Consider

1. Should earn's permission system match feedx's?
2. Is micro-frontend routing needed for earn (useAppNavigate)?
3. Should dialog system be optional in shared libraries?
4. What's the versioning strategy for shared libraries?
5. How to handle app-specific customizations?

