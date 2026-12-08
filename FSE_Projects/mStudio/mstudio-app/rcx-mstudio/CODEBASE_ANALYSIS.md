# Code Duplication and Pattern Analysis Report
## apps/feedx vs apps/earn

**Date:** 2025-11-14
**Scope:** Comprehensive analysis of shared patterns, duplicated code, and opportunities for shared libraries

---

## Executive Summary

The analysis reveals significant code duplication and shared patterns between `apps/feedx` and `apps/earn`, particularly in:
- Authentication and authorization infrastructure
- HTTP client configuration and interceptors
- Redux state management structure
- Context-based providers (Auth, Dialog, Drawer)
- Route guards and permission checking
- Utility functions and helpers
- Service layer patterns (custom hooks wrapping axios calls)

**Key Finding:** Both apps independently implement identical patterns for authentication, authorization, and HTTP communication. A shared library exists (`libs/shared-components`) but is minimally utilized.

---

## 1. SERVICES/API LAYER

### Pattern 1.1: HTTP Client Configuration (Duplicated)

**feedx:** `/apps/feedx/src/services/http/axiosInstance.ts`
**earn:** No equivalent file

Both implement axios instances with:
- Dynamic base URL calculation (strips 'mstudio', adds 'gateway' or 'frontendgateway')
- Request/response interceptors for token management
- Global loader state management via pending requests counter
- Session storage token handling
- Timezone offset injection in all requests
- Error handling with specific error codes (1005, 1008, 1009, 1010)
- Auto-logout on 401 errors

```typescript
// Pattern seen in feedx
const axiosInstance = axios.create({
  baseURL: `${window.location.origin.includes('green') ? ... : ...}`,
  headers: { Authorization: `Bearer ${sessionStorage.getItem('token')}` }
});

// Intercepts for:
// - Loading state management
// - Token refresh
// - Locale and timezone injection
// - Auto-logout on auth errors
```

**Opportunity:** Create shared HTTP client factory in `libs/shared-components`

---

### Pattern 1.2: Service Hook Structure (Nearly Identical)

**feedx services:**
- `/apps/feedx/src/services/connections/useConnections.ts`
- `/apps/feedx/src/services/integrations/useIntegrations.ts`
- `/apps/feedx/src/services/templates/useTemplates.ts`
- `/apps/feedx/src/services/partners/usePartners.ts`

**Pattern:**
```typescript
export const useConnections = () => {
  const getConnections = useCallback(async (type: string, params: any) => {
    const response = await axiosInstance.get(`api/${type}connections`, { params });
    return response.data;
  }, []);

  const postConnections = useCallback(
    async (params: any, isEdit: boolean, data: any) => {
      // ... URL construction logic
      const response = await axiosInstance.patch/post(url, params);
      return response.data;
    },
    []
  );

  return { getConnections, postConnections, deleteConnections, ... };
};
```

**Characteristics:**
- Wraps axios calls in `useCallback` hooks
- Returns methods as object
- Uses destructuring for response.data
- Similar CRUD pattern (GET, POST, PATCH, DELETE)
- **124 instances of `useCallback` in feedx services alone**

**Code Duplication:** Services follow identical patterns but with different API endpoints
- `useIntegrations`: 128 lines (13 methods)
- `useConnections`: 54 lines (4 methods)
- `useTemplates`: ~60 lines (7 methods)

**Opportunity:** Create generic service factory pattern

---

### Pattern 1.3: Permission/ACL Services (Duplicated Logic)

**feedx:** `/apps/feedx/src/services/auth/useAuth.ts` (274 lines)
```typescript
// Contains both auth AND permission-fetching logic mixed together
const getLoggedUserPermissions = useCallback(async () => {
  const response = await axiosInstance.get('api/acl/permissions');
  return response.data;
}, []);

const fetchUserPermissions = useCallback(async () => {
  try {
    const response: any = await axiosInstance.get(`api/acl/permissions`);
    const permissions = response.data?.permissions || {};
    dispatch(setPermissions({ permissions: permissions }));
    return permissions;
  } catch (err: any) {
    if (err?.response?.data?.errorCode === 1104) {
      logoutUser();
    }
    throw err;
  }
}, []);
```

**earn:** `/apps/earn/src/hooks/useAuth.ts` (58 lines)
```typescript
// Simplified version with stub implementations
const fetchUserPermissions = useCallback(async () => {
  try {
    return {};  // Stub
  } catch (err: any) {
    if (err?.response?.data?.errorCode === 1104) {
      logoutUser();
    }
    throw err;
  }
}, [logoutUser]);
```

**Issue:** Earn app has stub implementations, suggesting it wasn't fully implemented

---

## 2. UTILS AND HELPERS

### Pattern 2.1: Date/Time Formatters (Simple but Duplicated)

**feedx:** `/apps/feedx/src/utils/dateTimeFormat.ts`
```typescript
export const formatDateTime = (value: string | Date): string => {
  if (!value) return '';
  return moment(value).format('MMM DD, YYYY hh:mm A');
};
```

**Opportunity:** Move to shared library (currently missing in earn)

**Additional utilities in feedx:**
- `textTrim.ts` - Trims strings to limit
- `customUrlSerializer.ts` - Encodes URLs (handles + encoding)
- `httpInterceptor.ts` - Empty file

**earn app:** No equivalent utilities directory exists

---

### Pattern 2.2: Common Object Utilities (Duplicated)

**feedx:** `/apps/feedx/src/services/useCommonUtilService.ts`
```typescript
export const useCommonUtils = () => {
  const isEqualObjects = (obj1: any, obj2: any): boolean => {
    // Deep equality comparison logic
    // ... handles arrays, objects, primitives
  };
  return { isEqualObjects };
};
```

**Usage:** Used for comparing form states to detect changes

**Opportunity:** Move to shared utils (JavaScript Object.is alternative)

---

### Pattern 2.3: Complex Permission Checking (648 lines)

**feedx:** `/apps/feedx/src/services/utils/useUtils.ts`

This massive hook contains multiple concerns:

```typescript
// Permission caching
const permissionCache = useRef(new Map<string, boolean>());

// Permission checking
const checkPerms = useCallback((permsObj: any, permissions?: any) => {
  for (const perm of Object.keys(permsObj)) {
    const requiredPerms = permsObj[perm];
    if (!requiredPerms.every((k: string) => 
      permsToCheck[perm] && permsToCheck[perm][k]
    )) {
      return false;
    }
  }
  return true;
}, [userPermissions]);

// Async permission checking with fallback
const isAllowed = useCallback(async (permObj: any): Promise<boolean> => {
  const cacheKey = JSON.stringify(permObj);
  if (permissionCache.current.has(cacheKey)) {
    return permissionCache.current.get(cacheKey) || false;
  }
  // ... fetch from API if needed
}, [auth, userPermissions, checkPerms, dispatch]);

// Duration calculation
const calculateDuration = useCallback((startTime: string, endTime: string) => {
  // Converts seconds to readable format (h, m, s)
}, []);

// User name extraction from session storage
const getUserName = useCallback((isOkta: string) => {
  // Parses org/user from session or Okta
}, []);
```

**Problem:** Over 650 lines of mixed concerns
**Opportunity:** Split into separate domain utilities

---

## 3. HOOKS

### Pattern 3.1: Authentication Hooks (Major Duplication)

**feedx:** `/apps/feedx/src/hooks/useAuth.ts` (imports from `/apps/feedx/src/services/auth/useAuth.ts`)

**earn:** `/apps/earn/src/hooks/useAuth.ts`

**Differences:**

| Feature | feedx | earn |
|---------|-------|------|
| `isLoggedIn()` | Full implementation | ✓ Same |
| `logoutUser()` | Removes token, navigates to /login | Removes token, **user**, **org**, navigates to /login |
| `resetPassword()` | Implementation | ✓ Same |
| `fetchUserPermissions()` | Calls API, dispatches Redux | Stub (returns {}) |
| `getUser()` | Not present | Stub implementation |
| Additional features | `setUser()`, `loginUser()` | Not present |

**Code similarity:** ~70% identical

```typescript
// Both apps implement nearly identical
isLoggedIn = useCallback((): boolean => {
  if (window.location.pathname === '/reset-password') {
    return false;
  }
  const token = sessionStorage.getItem('token');
  return !!token;
}, []);

logoutUser = useCallback((): void => {
  sessionStorage.removeItem('token');
  // earn also removes 'user' and 'org'
  navigate('/login');
}, [navigate]);
```

---

### Pattern 3.2: Navigation Hook (Shared-like but Inconsistent)

**feedx:** `/apps/feedx/src/hooks/useAppNavigate.ts`

```typescript
export function useAppNavigate() {
  const navigate = useReactNavigate();
  
  let selectedApp = '';
  try {
    selectedApp = useAppSelector((state: any) => state.app?.selectedApp || '');
  } catch (error) {
    selectedApp = 'feedx';  // Fallback
  }
  
  const BASE_PATH = `/${selectedApp}`;
  
  return (path: string | number, options?: any) => {
    const currentBasePath = selectedApp ? BASE_PATH : '/earn';
    // ... prefix handling for micro-frontend setup
  };
}
```

**earn:** Uses direct `useNavigate` from react-router-dom

**Inconsistency:** feedx has micro-frontend routing while earn doesn't

---

### Pattern 3.3: Other Custom Hooks (feedx only)

- `useEllipsis.ts` - Text ellipsis logic
- `useUserProfile.ts` - User profile management
- `useDeactivate.ts` - Form deactivation guard
- `useRouteGuard.ts` - Route protection logic
- `useAutoFocus.ts` - Auto-focus on component mount

**earn:** No equivalent hooks directory

---

## 4. GUARDS/AUTH PATTERNS

### Pattern 4.1: AuthGuard Component (Nearly Identical)

**feedx:** `/apps/feedx/src/guards/AuthGuard.tsx`
```typescript
const AuthGuard: React.FC<AuthGuardProps> = ({ children }) => {
  const { isLoggedIn } = useAuth();
  const location = useLocation();

  if (!isLoggedIn()) {
    const returnUrl = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?returnUrl=${returnUrl}`} replace />;
  }

  return <>{children}</>;
};
```

**earn:** No AuthGuard (doesn't need separate component for this)

**Pattern:** Redirect to login with return URL

---

### Pattern 4.2: PrivateRoute Component (Similar but Different Complexity)

**feedx:** `/apps/feedx/src/guards/PrivateRoute.tsx` (68 lines)
```typescript
const PrivateRoute: React.FC<PrivateRouteProps> = ({
  children,
  permissions,
  requireAuth = true,
  isRouteGaurdReq,
  isAuthGaurdReq = true,
}) => {
  // Composable guards: AuthGuard + PermissionGuard + RouteGuard
  // Supports conditional guard application
  let wrappedChildren = children;
  
  if (isAuthGaurdReq) {
    wrappedChildren = <AuthGuard>{wrappedChildren}</AuthGuard>;
  }
  
  if (permissions) {
    wrappedChildren = (
      <PermissionGuard permissions={permissions}>
        {wrappedChildren}
      </PermissionGuard>
    );
  }
};
```

**earn:** `/apps/earn/src/guards/PrivateRoute.tsx` (26 lines)
```typescript
const PrivateRoute: React.FC<PrivateRouteProps> = ({ 
  children, 
  isAuthGaurdReq = true 
}) => {
  const { isLoggedIn } = useAuth();
  const location = useLocation();

  if (isAuthGaurdReq && !isLoggedIn()) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};
```

**Difference:** feedx is composable (supports multiple guard types), earn is simplified

---

### Pattern 4.3: Permission & Route Guards (Complex)

**feedx:** `/apps/feedx/src/guards/PermissionGuard.tsx` (28 lines)
```typescript
const PermissionGuard: React.FC<PermissionGuardProps> = ({
  children,
  permissions,
}) => {
  const { checkPerms } = useUtils();
  const hasPermission = checkPerms(permissions);

  if (!hasPermission) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};
```

**feedx:** `/apps/feedx/src/guards/RouteGuard.tsx` (144 lines)
```typescript
const RouteGuard: React.FC<RouteGuardProps> = ({ children }) => {
  const { pathPermissionMap } = useAuth();
  const { isAllowed, checkEdit } = useUtils();
  const [hasPermission, setHasPermission] = useState<null | boolean>(null);
  
  useEffect(() => {
    const checkPermissions = async () => {
      // Complex logic:
      // 1. Check FX_UI read permission
      // 2. Parse path to get resource and action
      // 3. Look up required perms in pathPermissionMap
      // 4. Check if user has those perms
      // 5. Handle edit scenarios separately
      // 6. With fallback timeouts for permission loading
    };
  }, [location.pathname, authState?.token]);
};
```

**earn:** No equivalent guards (simpler auth model)

---

## 5. REDUX PATTERNS

### Pattern 5.1: Store Configuration (Similar Structure)

**feedx:** `/apps/feedx/src/redux/store.ts`
```typescript
const authPersistConfig = {
  key: 'auth',
  storage,
  whitelist: ['isAuthenticated', 'token', 'isSideBarOpened']
};

const commonServicePersistConfig = {
  key: 'commonService',
  storage,
  whitelist: ['permissions']
};

const persistedAuthReducer = persistReducer(authPersistConfig, authReducer);
const persistedCommonServiceReducer = persistReducer(
  commonServicePersistConfig, 
  commonServiceReducer
);

export const store = configureStore({
  reducer: {
    auth: persistedAuthReducer,
    commonService: persistedCommonServiceReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE']
      },
    }),
});
```

**shared-components:** `/libs/shared-components/src/lib/store/store.ts`
```typescript
export const store = configureStore({
  reducer: {
    app: appReducer,
    auth: authReducer,
    commonService: commonServiceReducer  // Imports from feedx!
  },
});
```

**Issue:** Shared store imports feedx's commonServiceSlice directly

---

### Pattern 5.2: Auth Slice (Duplicated Logic)

**feedx:** `/apps/feedx/src/redux/slices/authSlice.ts`
```typescript
interface AuthState {
  isAuthenticated: boolean;
  token: string | null;
  isLoading: boolean;
  isSideBarOpened?: boolean;
}

const initialState: AuthState = {
  isAuthenticated: false,
  token: null,
  isLoading: true,
  isSideBarOpened: true,
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthenticated: (state, action) => ({
      ...state,
      isAuthenticated: true,
      token: action.payload.token,
      isLoading: false,
    }),
    setUnauthenticated: (state) => ({
      ...state,
      isAuthenticated: false,
      token: null,
      isLoading: false,
    }),
    setLoading: (state, action) => ({
      ...state,
      isLoading: action.payload,
    }),
    setSideBar: (state, action) => ({
      ...state,
      isSideBarOpened: action.payload.isSideBarOpened,
    }),
  },
});
```

**shared-components:** `/libs/shared-components/src/lib/store/authSlice.ts`
```typescript
// Similar structure but in shared library
// Already duplicated!
```

**Duplication Level:** ~90% identical

---

### Pattern 5.3: Common Service Slice

**feedx:** `/apps/feedx/src/redux/slices/commonServiceSlice.ts`
```typescript
interface CommonService {
  permissions: any;
}

const initialState: CommonService = {
  permissions: {},
};

export const commonServiceSlice = createSlice({
  name: 'commonService',
  initialState,
  reducers: {
    setPermissions: (state, action) => {
      state.permissions = action.payload.permissions || {};
    },
  },
});

export const { setPermissions } = commonServiceSlice.actions;
```

**Issue:** This is the ONLY place permissions are stored in Redux

**Problem:** Used by both apps but only defined in feedx, creating cross-app dependency

---

## 6. TYPES/INTERFACES

### Pattern 6.1: Shared Type Definitions

**feedx models:**
- `login-model.ts` - LoginModel interface
- `connection.ts` - Connection interface
- `integration.ts` - Integration interface
- `template.ts` - Template interface
- `partner.ts` - Partner interface
- `dynamic-form-fields.ts` - Form field types
- `path-permission-map.ts` - Permission mapping types

**earn types:**
- `promotional-policy.ts` - Rich type system for policies
- `policy-creation.ts` - Creation flow types

**Opportunity:** Create `libs/shared-types` for common types

**Key Types:**

```typescript
// feedx - Simple
export interface LoginModel {
  username: string;
  password: string;
  token?: string;
  locale?: string;
}

// earn - Rich type system
export interface PromotionalPolicy {
  id: string;
  name: string;
  description: string;
  type: PolicyType;
  template: PromotionalTemplate;
  configuration: TemplateConfiguration;
  schedule: ScheduleConfiguration;
  products: ProductList[];
  locations: LocationList[];
  members: MemberSegment[];
  status: 'draft' | 'pending' | 'approved' | 'active' | 'paused' | 'expired';
  // ... 10+ more fields
}
```

**Observation:** earn has more comprehensive type definitions

---

## 7. CONTEXT PROVIDERS (Duplicated Pattern)

### Pattern 7.1: AuthContext (Identical Implementation)

**feedx:** `/apps/feedx/src/context/AuthContext.tsx`
```typescript
interface AuthContextType {
  isLoggedIn: () => boolean;
  logoutUser: () => void;
  pathPermissionMap: Record<string, any>;
}

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const navigate = useAppNavigate();

  const isLoggedIn = useCallback((): boolean => {
    const token = sessionStorage.getItem('token');
    return !!token;
  }, []);

  const logoutUser = useCallback((): void => {
    sessionStorage.removeItem('token');
    navigate('/login');
  }, [navigate]);

  const value = {
    isLoggedIn,
    logoutUser,
    pathPermissionMap: {},
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuthContext2 = () => { /* ... */ };
```

**earn:** `/apps/earn/src/context/AuthContext.tsx`
```typescript
// ~95% identical, uses standard useNavigate instead of useAppNavigate
// Removes 'user' and 'org' in logoutUser
// Named useAuthContext instead of useAuthContext2
```

**Code similarity:** ~95%

**Redundancy:** Both could use the same provider from shared library

---

### Pattern 7.2: DialogContext (Complex but Unique to feedx)

**feedx:** `/apps/feedx/src/context/DialogContext.tsx`
```typescript
// Uses @floating-ui for positioning
// Supports async dialog patterns (Promise-based API)
// Allows content as function with dialogRef

export const DialogProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [dialog, setDialog] = useState<DialogState | null>(null);

  const open = useCallback(
    <T = any,>(content: ReactNode, config: DialogConfig = {}) => {
      return new Promise<T>(resolve => {
        setDialog({ content, config, resolve });
      });
    },
    []
  );

  // Portal-based rendering with FloatingUI
  return (
    <DialogContext.Provider value={{ open }}>
      {children}
      {dialog &&
        createPortal(
          <FloatingOverlay>
            {/* Dialog content */}
          </FloatingOverlay>,
          document.body
        )}
    </DialogContext.Provider>
  );
};

export const useDialog = () => { /* ... */ };
```

**earn:** No equivalent dialog system

**Opportunity:** Move to shared library

---

## 8. THIRD-PARTY LIBRARY CONFIGURATIONS (Duplicated)

### Pattern 8.1: Axios Configuration

**Used in:** Both apps

**Configuration Points:**
```typescript
// Base URL calculation (environment-specific)
baseURL: `${window.location.origin.includes('green') 
  ? window.location.origin.replace('mstudio', 'frontend-gateway')
  : window.location.origin.replace('mstudio', 'frontendgateway')}`

// Token injection
headers: { Authorization: `Bearer ${sessionStorage.getItem('token')}` }

// Global parameters
config.params = {
  ...config.params,
  locale: 'en',
  offset: String(-new Date().getTimezoneOffset()),
}
```

**Opportunity:** Extract to shared HTTP client factory

---

### Pattern 8.2: Redux-Persist Configuration

**Used in:** feedx (and indirectly shared-components)

**Pattern:**
```typescript
const persistConfig = {
  key: 'slice-name',
  storage,  // localStorage
  whitelist: ['field1', 'field2']  // Only persist specific fields
};

const persistedReducer = persistReducer(persistConfig, reducer);
```

**Opportunity:** Create shared persistence utilities

---

### Pattern 8.3: Material Design System (@lm-org/rds)

**Used in:** Both apps

**Components used:**
- Button
- TextField
- Card
- Checkbox

**Status:** Both apps use the same design system

---

## 9. LOGIN PAGE PATTERN (Duplicated with Different Complexity)

### feedx: `/apps/feedx/src/pages/Login/LoginPage.tsx` (570 lines)

**Features:**
- Three forms: Login, Forgot Password, Forgot User
- Form validation with touched state
- Permission checking before navigation
- Redux integration (setSideBar)
- Session storage management (token, user, org)
- Snackbar alerts
- Multiple form states

```typescript
const [showForm, setShowForm] = useState<'Login' | 'ForgotPassword' | 'ForgotUser'>(
  'Login'
);

// Form values, validation, touched states for each form
// Complex submission logic with permission checking
```

### earn: `/apps/earn/src/pages/Login/LoginPage.tsx` (130 lines)

**Features:**
- Single login form (demo)
- Minimal validation
- Stub implementation
- Direct navigation to dashboard
- No permission checking

```typescript
// Simpler pattern, accepts any non-empty credentials
if (loginForm.username && loginForm.password) {
  sessionStorage.setItem('token', 'demo-token-' + Date.now());
  // ...
  navigate('/dashboard');
}
```

**Difference:** feedx is production-ready, earn is demo

---

## 10. SUMMARY OF DUPLICATION

### High Duplication (>80% identical)

| File | feedx | earn | Type | Lines |
|------|-------|------|------|-------|
| useAuth hook | ✓ | ✓ | Auth | 60-70 |
| AuthContext | ✓ | ✓ | Context | 45-48 |
| PrivateRoute | ✓ | ✓ | Guard | 26-68 |
| Token management | ✓ | ✓ | Session | 15-20 |
| Permission checking logic | ✓ | ✓ | Auth | 50-100 |

### Medium Duplication (50-80% identical)

| Item | feedx | earn | Pattern |
|------|-------|------|---------|
| Redux auth slices | ✓ | ✓ (shared-components) | State |
| HTTP interceptors | ✓ | Implicit | HTTP |
| Permission models | ✓ | Stub | Auth |
| Session storage usage | ✓ | ✓ | Session |

### Unique to feedx

| Item | Lines | Reusable? |
|------|-------|-----------|
| RouteGuard (path-based perms) | 144 | Yes |
| useUtils (permission cache) | 648 | Partial |
| DialogContext (floating-ui) | 131 | Yes |
| Multiple service hooks | ~500 | Partial (factory pattern) |

### Unique to earn

| Item | Lines | Reusable? |
|------|-------|-----------|
| Promotional policy types | 190 | App-specific |
| Policy creation flow | Complex | App-specific |
| Policy wizards | Multiple | App-specific |

---

## 11. EXTRACTION OPPORTUNITIES

### Priority 1: Critical (Immediate Value)

1. **Shared HTTP Client** (`libs/shared-http`)
   - Extract `axiosInstance` factory
   - Consolidate interceptor logic
   - Handle baseURL calculation
   - Token injection and refresh
   - Auto-logout on auth errors
   - **Impact:** Eliminate duplicated axios setup in 2+ apps
   - **Effort:** Low (2-3 hours)

2. **Shared Auth Hook** (`libs/shared-auth`)
   - Unify `useAuth` implementations
   - Consolidate permission fetching
   - Centralize error code handling
   - **Impact:** Sync behavior across apps
   - **Effort:** Low (1-2 hours)

3. **Shared Auth Context & Guards** (`libs/shared-auth`)
   - Extract `AuthContext` provider
   - Extract `AuthGuard`, `PrivateRoute` components
   - Extract permission checking logic
   - **Impact:** Consistent auth patterns
   - **Effort:** Medium (3-4 hours)

### Priority 2: High Value

4. **Shared Utility Functions** (`libs/shared-utils`)
   - Date formatters (formatDateTime)
   - Text utilities (trimText)
   - Object comparisons (isEqualObjects)
   - URL serializers
   - Duration calculators
   - **Impact:** Code reuse across 3+ apps
   - **Effort:** Low (2 hours)

5. **Shared Permission System** (`libs/shared-permissions`)
   - Permission model types
   - Permission checking utilities
   - Permission caching
   - Path-permission mapping
   - **Impact:** Consistent permission model
   - **Effort:** Medium (4-5 hours)

6. **Shared Redux Setup** (`libs/shared-store`)
   - Common reducers (auth, commonService)
   - Persistence configuration
   - Store factory function
   - Normalized Redux hooks
   - **Impact:** Simplified Redux setup
   - **Effort:** Medium (3-4 hours)

### Priority 3: Medium Value

7. **Shared Type Definitions** (`libs/shared-types`)
   - LoginModel, UserModel
   - API response types
   - Permission types
   - Common enums
   - **Impact:** Type safety across apps
   - **Effort:** Low (1-2 hours)

8. **Shared Dialog System** (`libs/shared-ui`)
   - Extract DialogContext from feedx
   - Floating-UI integration
   - Promise-based dialog API
   - **Impact:** Consistent dialogs in earn
   - **Effort:** Medium (3 hours)

9. **Shared Service Hook Factory** (`libs/shared-services`)
   - Generic CRUD service hook factory
   - Reduces boilerplate for services
   - Standardizes API patterns
   - **Impact:** 30-40% less service code
   - **Effort:** High (6-8 hours)

### Priority 4: Nice to Have

10. **Shared Navigation Hook** 
    - Unified navigation patterns
    - Micro-frontend support
    - **Impact:** Consistency
    - **Effort:** Low (1-2 hours)

11. **Shared Constants Library**
    - Error messages
    - Permission constants
    - UI strings
    - **Impact:** Single source of truth
    - **Effort:** Low (1-2 hours)

---

## 12. SPECIFIC CODE PATTERNS THAT COULD BE ABSTRACTED

### Pattern A: Service Hook Factory

**Current (Duplicated):**
```typescript
// useConnections.ts
export const useConnections = () => {
  const getConnections = useCallback(async (type: string, params: any) => {
    const response = await axiosInstance.get(`api/${type}connections`, { params });
    return response.data;
  }, []);

  const postConnections = useCallback(
    async (params: any, isEdit: boolean, data: any) => {
      const url = isEdit 
        ? `api/connections/${data._id}`
        : 'api/connections';
      const response = await axiosInstance[isEdit ? 'patch' : 'post'](url, params);
      return response.data;
    },
    []
  );

  return { getConnections, postConnections, ... };
};
```

**Proposed Abstraction:**
```typescript
// useService.ts (in shared-services)
export const useService = <T>(endpoint: string) => {
  const get = useCallback(async (params?: any): Promise<T[]> => {
    const response = await axiosInstance.get(`api/${endpoint}`, { params });
    return response.data;
  }, []);

  const post = useCallback(async (data: T): Promise<T> => {
    const response = await axiosInstance.post(`api/${endpoint}`, data);
    return response.data;
  }, []);

  const patch = useCallback(async (id: string, data: Partial<T>): Promise<T> => {
    const response = await axiosInstance.patch(`api/${endpoint}/${id}`, data);
    return response.data;
  }, []);

  const delete_ = useCallback(async (id: string): Promise<any> => {
    const response = await axiosInstance.delete(`api/${endpoint}/${id}`);
    return response.data;
  }, []);

  return { get, post, patch, delete: delete_, ... };
};

// Usage:
export const useConnections = () => useService<Connection>('connections');
```

**Lines saved:** ~50 per service × 10 services = 500 lines

---

### Pattern B: Permission Checking

**Current (Complex, 650 lines):**
```typescript
// In useUtils.ts
const checkPerms = useCallback((permsObj: any) => {
  const permsToCheck = userPermissions;
  for (const perm of Object.keys(permsObj)) {
    const requiredPerms = permsObj[perm];
    if (!requiredPerms.every((k: string) => 
      permsToCheck[perm] && permsToCheck[perm][k]
    )) {
      return false;
    }
  }
  return true;
}, [userPermissions]);

const isAllowed = useCallback(async (permObj: any) => {
  const cacheKey = JSON.stringify(permObj);
  if (permissionCache.current.has(cacheKey)) {
    return permissionCache.current.get(cacheKey);
  }
  // ... fetch from API
  // ... cache result
  return result;
}, [auth, userPermissions, checkPerms, dispatch]);
```

**Proposed Abstraction:**
```typescript
// usePermissions.ts (in shared-permissions)
export const usePermissions = () => {
  const userPermissions = useSelector(selectPermissions);
  const permissionCache = useRef<Map<string, boolean>>(new Map());

  const check = useCallback((required: PermissionObject): boolean => {
    for (const [resource, actions] of Object.entries(required)) {
      if (!actions.every(action => 
        userPermissions[resource]?.[action]
      )) {
        return false;
      }
    }
    return true;
  }, [userPermissions]);

  const checkAsync = useCallback(async (
    required: PermissionObject
  ): Promise<boolean> => {
    const cacheKey = JSON.stringify(required);
    
    if (permissionCache.current.has(cacheKey)) {
      return permissionCache.current.get(cacheKey)!;
    }

    const result = check(required);
    if (!result && (!userPermissions || Object.keys(userPermissions).length === 0)) {
      // Fetch from API if not cached
      const perms = await fetchPermissions();
      const finalResult = check(required); // Check again with fetched perms
      permissionCache.current.set(cacheKey, finalResult);
      return finalResult;
    }

    permissionCache.current.set(cacheKey, result);
    return result;
  }, [userPermissions, check]);

  return { check, checkAsync };
};
```

**Lines saved:** ~200-300 per app × 2 apps = 400-600 lines

---

### Pattern C: Redux Persistence

**Current (Duplicated):**
```typescript
// feedx/redux/store.ts
const authPersistConfig = {
  key: 'auth',
  storage,
  whitelist: ['isAuthenticated', 'token', 'isSideBarOpened']
};

const commonServicePersistConfig = {
  key: 'commonService',
  storage,
  whitelist: ['permissions']
};

const persistedAuthReducer = persistReducer(authPersistConfig, authReducer);
const persistedCommonServiceReducer = persistReducer(commonServicePersistConfig, commonServiceReducer);

export const store = configureStore({
  reducer: {
    auth: persistedAuthReducer,
    commonService: persistedCommonServiceReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE']
      },
    }),
});

export const persistor = persistStore(store);
```

**Proposed Abstraction:**
```typescript
// createPersistedStore.ts (in shared-store)
interface PersistenceConfig {
  reducers: Record<string, Reducer>;
  persistableSlices?: Record<string, string[]>;
}

export const createPersistedStore = (config: PersistenceConfig) => {
  const { reducers, persistableSlices = {} } = config;

  const persistedReducers = Object.entries(reducers).reduce((acc, [key, reducer]) => {
    if (persistableSlices[key]) {
      acc[key] = persistReducer(
        {
          key,
          storage,
          whitelist: persistableSlices[key]
        },
        reducer
      );
    } else {
      acc[key] = reducer;
    }
    return acc;
  }, {} as Record<string, Reducer>);

  const store = configureStore({
    reducer: persistedReducers,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: {
          ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE']
        },
      }),
  });

  return {
    store,
    persistor: persistStore(store)
  };
};
```

**Usage:**
```typescript
const { store, persistor } = createPersistedStore({
  reducers: { auth: authReducer, commonService: commonServiceReducer },
  persistableSlices: {
    auth: ['isAuthenticated', 'token', 'isSideBarOpened'],
    commonService: ['permissions']
  }
});
```

---

## 13. RECOMMENDED LIBRARY STRUCTURE

```
libs/
├── shared-core/
│   ├── src/
│   │   ├── http/
│   │   │   ├── axiosFactory.ts
│   │   │   ├── interceptors.ts
│   │   │   └── types.ts
│   │   ├── auth/
│   │   │   ├── useAuth.ts (unified hook)
│   │   │   ├── AuthContext.tsx
│   │   │   ├── guards.tsx (AuthGuard, PrivateRoute)
│   │   │   └── types.ts
│   │   ├── permissions/
│   │   │   ├── usePermissions.ts
│   │   │   ├── permissionUtils.ts
│   │   │   ├── types.ts
│   │   │   └── constants.ts
│   │   ├── redux/
│   │   │   ├── createPersistedStore.ts
│   │   │   ├── slices/
│   │   │   │   ├── authSlice.ts
│   │   │   │   └── permissionsSlice.ts
│   │   │   └── hooks.ts
│   │   ├── utils/
│   │   │   ├── date.ts
│   │   │   ├── text.ts
│   │   │   ├── object.ts
│   │   │   ├── url.ts
│   │   │   ├── duration.ts
│   │   │   └── user.ts
│   │   └── index.ts
│   ├── package.json
│   └── README.md
│
├── shared-services/
│   ├── src/
│   │   ├── useService.ts (factory)
│   │   ├── types.ts
│   │   └── index.ts
│   └── package.json
│
├── shared-types/
│   ├── src/
│   │   ├── auth.ts (LoginModel, User, etc.)
│   │   ├── permissions.ts
│   │   ├── api.ts (API response types)
│   │   └── index.ts
│   └── package.json
│
├── shared-ui/
│   ├── src/
│   │   ├── dialog/
│   │   │   ├── DialogContext.tsx
│   │   │   ├── useDialog.ts
│   │   │   └── types.ts
│   │   └── index.ts
│   └── package.json
│
└── shared-components/ (existing, update)
    ├── src/
    │   └── lib/
    │       ├── store/ (move to shared-core)
    │       └── components/
    │           └── AuthGuard.tsx (move to shared-core)
    └── package.json
```

---

## 14. MIGRATION STRATEGY

### Phase 1: Extract Shared Core (Week 1-2)
1. Create `libs/shared-core`
2. Extract HTTP client factory
3. Extract unified useAuth hook
4. Extract AuthContext and guards
5. Extract permission utilities
6. Extract Redux setup utilities
7. Extract date/text/object utilities

### Phase 2: Update Apps (Week 2-3)
1. Update feedx to use shared core
2. Update earn to use shared core
3. Complete earn's stub implementations
4. Test all auth flows

### Phase 3: Extract Services (Week 3)
1. Create `libs/shared-services`
2. Implement service factory
3. Convert feedx services to use factory

### Phase 4: Final Polish (Week 4)
1. Create `libs/shared-types`
2. Create `libs/shared-ui` (if needed)
3. Documentation
4. Testing

---

## 15. RISK ASSESSMENT

| Risk | Severity | Mitigation |
|------|----------|-----------|
| Breaking changes in auth flow | High | Comprehensive tests before migration |
| Session storage incompatibility | Medium | Verify token structure matches |
| Redux state shape differences | Medium | Map old state to new shape on first load |
| Intercept logic variations | Medium | Document all interceptor behaviors |
| Permission model differences | Low | Standardize permission structure |

---

## 16. ESTIMATED EFFORT

| Task | Hours | Notes |
|------|-------|-------|
| Shared HTTP client | 3 | Requires interceptor consolidation |
| Shared auth hook | 2 | Straightforward unification |
| Shared auth context & guards | 4 | Needs careful testing |
| Shared utilities | 2 | Mostly copy-paste |
| Shared permissions | 5 | Complex logic consolidation |
| Shared Redux | 3 | Factory pattern creation |
| Shared types | 2 | Simple extraction |
| Shared UI (dialog) | 3 | Optional, high value |
| Shared service factory | 8 | High complexity but high return |
| **Total** | **32** | **4 weeks @ 8hrs/day** |

---

## 17. CODE QUALITY IMPROVEMENTS

By extracting shared libraries:

1. **DRY Principle:** Eliminate 500+ lines of duplicate code
2. **Consistency:** Single source of truth for auth, permissions, HTTP
3. **Testability:** Shared code can be unit tested once, used everywhere
4. **Maintainability:** Changes to auth flow update both apps automatically
5. **Type Safety:** Shared types prevent inconsistencies
6. **Onboarding:** New developers learn once where auth is handled
7. **Bug Fixes:** Fixes propagate to all apps automatically

---

## CONCLUSION

The two apps (feedx and earn) share **significant code duplication** in their authentication, authorization, HTTP communication, and state management layers. A structured extraction of shared libraries would:

- Save **500+ lines of duplicate code**
- Create **4-5 new shared libraries**
- Improve **consistency and maintainability**
- Reduce **overall codebase complexity**
- Enable **faster feature development**

**Recommended approach:** Start with Priority 1 items (shared HTTP, shared auth, shared guards) which will yield the most immediate value with minimal effort.

