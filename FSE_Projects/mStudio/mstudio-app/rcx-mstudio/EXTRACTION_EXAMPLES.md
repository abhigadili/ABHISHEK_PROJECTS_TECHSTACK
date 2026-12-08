# Code Extraction Examples - Before & After

This document shows concrete examples of how to refactor duplicated code.

---

## Example 1: HTTP Client Factory

### Current State (Duplicated in feedx)

**File:** `/apps/feedx/src/services/http/axiosInstance.ts` (99 lines)

```typescript
import { globalLoaderState } from '../../components/Loader/LoaderContext';
import axios from 'axios';

let pendingRequests = 0;
const initAxios = async () => {
  const axiosInstance = axios.create({
    baseURL: `${window.location.origin.includes('green') ? `${window.location.origin.replace('mstudio', 'frontend-gateway')}` : `${window.location.origin.replace('mstudio', 'frontendgateway')}`}`,
    headers: {
      Authorization: `Bearer ${sessionStorage.getItem('token')}`,
    },
  });

  axiosInstance.interceptors.request.use(
    (config: any) => {
      pendingRequests++;
      if (pendingRequests > 0) {
        globalLoaderState.setLoading(true);
      }
      const token = sessionStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      config.params = {
        ...config.params,
        locale: 'en',
        offset: String(-new Date().getTimezoneOffset()),
      };
      return config;
    },
    error => {
      pendingRequests--;
      if (pendingRequests === 0) {
        globalLoaderState.setLoading(false);
      }
      return Promise.reject(error);
    }
  );

  axiosInstance.interceptors.response.use(
    response => {
      pendingRequests--;
      if (pendingRequests === 0) {
        const lastAPIAccess = new Date().toISOString();
        sessionStorage.setItem('lastAPIAccess', lastAPIAccess);
        globalLoaderState.setLoading(false);
      }
      return response;
    },
    error => {
      pendingRequests--;
      if (pendingRequests === 0) {
        const lastAPIAccess = new Date().toISOString();
        sessionStorage.setItem('lastAPIAccess', lastAPIAccess);
        globalLoaderState.setLoading(false);
      }
      const errorResponse = error.response?.data;
      if (errorResponse) {
        const errorCodes = [1005, 1008, 1009, 1010];
        if (
          errorCodes.includes(errorResponse.code) ||
          errorResponse?.message?.toUpperCase() === 'UNAUTHORIZED'
        ) {
          globalLoaderState.setLogout(true);
          console.error(errorResponse.message);
        }
      }
      return Promise.reject(error);
    }
  );

  return axiosInstance;
};

const axiosInstancePromise = initAxios();
export default await axiosInstancePromise;
```

### Proposed Extraction

**New File:** `libs/shared-http/src/createAxiosClient.ts`

```typescript
import axios, { AxiosInstance } from 'axios';

export interface AxiosClientConfig {
  onLoadingChange?: (loading: boolean) => void;
  onLogout?: () => void;
  baseURLFallback?: string;
  errorCodes?: number[];
}

class PendingRequestsManager {
  private count = 0;
  private onLoadingChange?: (loading: boolean) => void;

  constructor(onLoadingChange?: (loading: boolean) => void) {
    this.onLoadingChange = onLoadingChange;
  }

  increment() {
    if (this.count === 0) {
      this.onLoadingChange?.(true);
    }
    this.count++;
  }

  decrement() {
    this.count--;
    if (this.count === 0) {
      this.onLoadingChange?.(false);
      sessionStorage.setItem('lastAPIAccess', new Date().toISOString());
    }
  }
}

export const createAxiosClient = (config: AxiosClientConfig = {}): AxiosInstance => {
  const {
    onLoadingChange,
    onLogout,
    baseURLFallback = 'frontendgateway',
    errorCodes = [1005, 1008, 1009, 1010],
  } = config;

  const baseURL = calculateBaseURL(baseURLFallback);
  const requestManager = new PendingRequestsManager(onLoadingChange);

  const axiosInstance = axios.create({
    baseURL,
    headers: {
      Authorization: `Bearer ${sessionStorage.getItem('token')}`,
    },
  });

  // Request interceptor
  axiosInstance.interceptors.request.use(
    (config) => {
      requestManager.increment();
      
      const token = sessionStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      config.params = {
        ...config.params,
        locale: 'en',
        offset: String(-new Date().getTimezoneOffset()),
      };

      return config;
    },
    (error) => {
      requestManager.decrement();
      return Promise.reject(error);
    }
  );

  // Response interceptor
  axiosInstance.interceptors.response.use(
    (response) => {
      requestManager.decrement();
      return response;
    },
    (error) => {
      requestManager.decrement();

      const errorResponse = error.response?.data;
      if (errorResponse) {
        if (
          errorCodes.includes(errorResponse.code) ||
          errorResponse?.message?.toUpperCase() === 'UNAUTHORIZED'
        ) {
          onLogout?.();
          console.error(errorResponse.message);
        }
      }

      return Promise.reject(error);
    }
  );

  return axiosInstance;
};

function calculateBaseURL(fallback: string): string {
  const isGreen = window.location.origin.includes('green');
  const suffix = isGreen ? 'frontend-gateway' : fallback;
  return window.location.origin.replace('mstudio', suffix);
}
```

### Updated Usage in Apps

**feedx:** `/apps/feedx/src/services/http/axiosInstance.ts` (6 lines)

```typescript
import { createAxiosClient } from '@libs/shared-http';
import { globalLoaderState } from '../../components/Loader/LoaderContext';

export default createAxiosClient({
  onLoadingChange: (loading) => globalLoaderState.setLoading(loading),
  onLogout: () => globalLoaderState.setLogout(true),
});
```

**earn:** `/apps/earn/src/services/http/axiosInstance.ts` (6 lines)

```typescript
import { createAxiosClient } from '@libs/shared-http';

export default createAxiosClient({
  // Optional: configure logging, etc.
});
```

**Lines saved:** 99 - 6 = 93 lines per app

---

## Example 2: useAuth Hook Unification

### Current State (70% duplicated)

**feedx:** `/apps/feedx/src/hooks/useAuth.ts`

```typescript
export const useAuth = () => {
  const navigate = useAppNavigate();
  const dispatch = useDispatch();

  const isLoggedIn = useCallback((): boolean => {
    if (window.location.pathname === '/reset-password') {
      return false;
    }
    const token = sessionStorage.getItem('token');
    return !!token;
  }, []);

  const logoutUser = useCallback((): void => {
    sessionStorage.removeItem('token');
    navigate('/login');
  }, [navigate]);

  const resetPassword = useCallback((): void => {
    localStorage.removeItem('token');
    navigate('/resetPassword');
  }, [navigate]);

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

  return {
    isLoggedIn,
    logoutUser,
    resetPassword,
    fetchUserPermissions,
  };
};
```

**earn:** `/apps/earn/src/hooks/useAuth.ts`

```typescript
export const useAuth = () => {
  const navigate = useNavigate();

  const isLoggedIn = useCallback((): boolean => {
    if (window.location.pathname === '/reset-password') {
      return false;
    }
    const token = sessionStorage.getItem('token');
    return !!token;
  }, []);

  const logoutUser = useCallback((): void => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('org');
    navigate('/login');
  }, [navigate]);

  const fetchUserPermissions = useCallback(async () => {
    try {
      return {}; // STUB!
    } catch (err: any) {
      if (err?.response?.data?.errorCode === 1104) {
        logoutUser();
      }
      throw err;
    }
  }, [logoutUser]);

  const getUser = useCallback(async (field?: string) => {
    const user = {};
    return field ? user[field] : user;
  }, []);

  return {
    isLoggedIn,
    logoutUser,
    fetchUserPermissions,
    getUser,
  };
};
```

### Proposed Extraction

**New File:** `libs/shared-auth/src/useAuth.ts`

```typescript
import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import axiosInstance from '@libs/shared-http';

export interface UseAuthOptions {
  permissionsEndpoint?: string;
  unauthorizedErrorCode?: number;
  onPermissionsFetched?: (permissions: any) => void;
  extraSessionKeys?: string[]; // e.g., ['user', 'org']
}

export const useAuth = (options: UseAuthOptions = {}) => {
  const {
    permissionsEndpoint = 'api/acl/permissions',
    unauthorizedErrorCode = 1104,
    onPermissionsFetched,
    extraSessionKeys = [],
  } = options;

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const isLoggedIn = useCallback((): boolean => {
    if (window.location.pathname === '/reset-password') {
      return false;
    }
    const token = sessionStorage.getItem('token');
    return !!token;
  }, []);

  const logoutUser = useCallback((): void => {
    sessionStorage.removeItem('token');
    extraSessionKeys.forEach(key => sessionStorage.removeItem(key));
    navigate('/login');
  }, [navigate, extraSessionKeys]);

  const fetchUserPermissions = useCallback(async () => {
    try {
      const response: any = await axiosInstance.get(permissionsEndpoint);
      const permissions = response.data?.permissions || {};
      onPermissionsFetched?.(permissions);
      return permissions;
    } catch (err: any) {
      if (err?.response?.data?.errorCode === unauthorizedErrorCode) {
        logoutUser();
      }
      throw err;
    }
  }, [permissionsEndpoint, unauthorizedErrorCode, logoutUser, onPermissionsFetched]);

  return {
    isLoggedIn,
    logoutUser,
    fetchUserPermissions,
  };
};
```

### Updated Usage

**feedx:** `/apps/feedx/src/hooks/useAuth.ts` (15 lines)

```typescript
import { useAuth as useSharedAuth } from '@libs/shared-auth';
import { useDispatch } from 'react-redux';
import { setPermissions } from '@/redux/slices/commonServiceSlice';

export const useAuth = () => {
  const dispatch = useDispatch();
  
  return useSharedAuth({
    extraSessionKeys: ['user', 'org'],
    onPermissionsFetched: (permissions) => {
      dispatch(setPermissions({ permissions }));
    },
  });
};
```

**earn:** `/apps/earn/src/hooks/useAuth.ts` (10 lines)

```typescript
import { useAuth as useSharedAuth } from '@libs/shared-auth';

export const useAuth = () => {
  return useSharedAuth({
    extraSessionKeys: ['user', 'org'],
  });
};
```

**Lines saved:** 70 - 10 = 60 lines per app

---

## Example 3: Service Hook Factory

### Current State (Duplicated)

**feedx:** `/apps/feedx/src/services/connections/useConnections.ts` (54 lines)

```typescript
import { useCallback } from 'react';
import axiosInstance from '../http/axiosInstance';

export const useConnections = () => {
  const getConnections = useCallback(async (type: string, params: any) => {
    const response = await axiosInstance.get(`api/${type}connections`, {
      params,
    });
    return response.data;
  }, []);

  const postConnections = useCallback(
    async (params: any, isEdit: boolean, data: any) => {
      const connectionType =
        data.connectionType === 'S3' ? 's3connections' : 'sftpconnections';
      let url = connectionType;

      if (isEdit) {
        url = `api/${url}/${data._id}`;
        const response = await axiosInstance.patch(url, params);
        return response.data;
      }

      const response = await axiosInstance.post(`api/${url}`, params);
      return response.data;
    },
    []
  );

  const deleteConnections = useCallback(async (params: any) => {
    const connectionType =
      params.connectionType === 'S3' ? 's3connections' : 'sftpconnections';
    const url = `api/${connectionType}/${params._id}`;
    const response = await axiosInstance.delete(url);
    return response.data;
  }, []);

  const connectionsValidate = useCallback(async (params: any) => {
    const response = await axiosInstance.post('api/testconnections', params);
    return response.data;
  }, []);

  return {
    getConnections,
    postConnections,
    deleteConnections,
    connectionsValidate,
  };
};
```

**feedx:** `/apps/feedx/src/services/integrations/useIntegrations.ts` (128 lines)

```typescript
// Similar pattern repeated for different endpoint
export const useIntegrations = () => {
  const getIntegrations = useCallback(async (params: any) => {
    const response = await axiosInstance.get('/api/integrations', { params });
    return response.data;
  }, []);

  const postIntegration = useCallback(
    async (params: any, isEdit: boolean, appendQuery?: boolean) => {
      let url = 'api/integrations';
      const query = JSON.stringify({ validation: true });

      if (isEdit) {
        url = `${url}/${params._id}`;
        if (appendQuery) {
          url = `${url}?query=${query}`;
        }
        const response = await axiosInstance.patch(url, params);
        return response.data;
      }

      if (appendQuery) {
        url = `${url}?query=${query}`;
      }
      const response = await axiosInstance.post(url, params);
      return response.data;
    },
    []
  );

  // ... 10+ more methods following same pattern
};
```

### Proposed Extraction

**New File:** `libs/shared-services/src/useService.ts`

```typescript
import { useCallback } from 'react';
import axiosInstance from '@libs/shared-http';

export interface ServiceHookOptions {
  baseEndpoint: string;
  queryParams?: Record<string, any>;
  transformEndpoint?: (endpoint: string, action: string, data?: any) => string;
  onError?: (error: any) => void;
}

export const useService = (options: ServiceHookOptions) => {
  const {
    baseEndpoint,
    queryParams = {},
    transformEndpoint,
    onError,
  } = options;

  const makeRequest = useCallback(
    async (method: 'get' | 'post' | 'patch' | 'delete', url: string, data?: any) => {
      try {
        let fullUrl = url.startsWith('api/') ? url : `api/${url}`;
        
        if (transformEndpoint) {
          fullUrl = transformEndpoint(fullUrl, method, data);
        }

        const config = method === 'get' ? { params: { ...queryParams, ...data } } : undefined;
        const response = await axiosInstance[method](fullUrl, config ? undefined : data, config);
        return response.data;
      } catch (error) {
        onError?.(error);
        throw error;
      }
    },
    [transformEndpoint, queryParams, onError]
  );

  const get = useCallback(
    async (params?: any) => makeRequest('get', baseEndpoint, params),
    [baseEndpoint, makeRequest]
  );

  const post = useCallback(
    async (data: any) => makeRequest('post', baseEndpoint, data),
    [baseEndpoint, makeRequest]
  );

  const patch = useCallback(
    async (id: string, data: any) => makeRequest('patch', `${baseEndpoint}/${id}`, data),
    [baseEndpoint, makeRequest]
  );

  const delete_ = useCallback(
    async (id: string) => makeRequest('delete', `${baseEndpoint}/${id}`),
    [baseEndpoint, makeRequest]
  );

  const custom = useCallback(
    async (method: 'get' | 'post' | 'patch' | 'delete', url: string, data?: any) =>
      makeRequest(method, url, data),
    [makeRequest]
  );

  return { get, post, patch, delete: delete_, custom };
};
```

### Updated Usage

**feedx:** `/apps/feedx/src/services/connections/useConnections.ts` (24 lines)

```typescript
import { useService } from '@libs/shared-services';

export const useConnections = () => {
  const baseService = useService({
    baseEndpoint: 'connections',
    transformEndpoint: (url, action, data) => {
      if (action === 'post' || action === 'patch') {
        const connectionType = data?.connectionType === 'S3' 
          ? 's3connections' 
          : 'sftpconnections';
        return url.replace('connections', connectionType);
      }
      return url;
    },
  });

  const connectionsValidate = async (params: any) => {
    return baseService.custom('post', 'testconnections', params);
  };

  return {
    ...baseService,
    connectionsValidate,
  };
};
```

**feedx:** `/apps/feedx/src/services/integrations/useIntegrations.ts` (35 lines)

```typescript
import { useService } from '@libs/shared-services';

export const useIntegrations = () => {
  const baseService = useService({
    baseEndpoint: 'integrations',
  });

  // Custom methods
  const publishIntegration = async (id: string) =>
    baseService.custom('post', `integrations/startpublish/${id}`, {});

  const resumeIntegration = async (id: string) =>
    baseService.custom('post', `integrations/resume/${id}`, {});

  const getRunHistories = async (params: any) =>
    baseService.custom('get', 'runhistories', params);

  // ... other custom methods

  return {
    ...baseService,
    publishIntegration,
    resumeIntegration,
    getRunHistories,
    // ...
  };
};
```

**Lines saved:** 54 + 128 = 182 lines → 24 + 35 = 59 lines = **123 lines saved** across 2 services

---

## Summary of Extractions

| Extraction | Lines Before | Lines After | Saved |
|-----------|--------------|-------------|-------|
| HTTP Client | 99 (feedx) | 6 (feedx) + 6 (earn) = 12 | 87 |
| useAuth Hook | 70 (feedx) + 58 (earn) = 128 | 15 (feedx) + 10 (earn) = 25 | 103 |
| Service Hooks | 200+ (feedx services) | 60 (shared) + 50 (apps) = 110 | 90+ |
| **Total** | **427+** | **147** | **280+** |

**Overall reduction:** ~65% less duplicated code

