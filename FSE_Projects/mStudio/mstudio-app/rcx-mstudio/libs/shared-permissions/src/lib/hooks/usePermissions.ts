import { useState, useCallback, useRef } from 'react';
import {
  UserPermissions,
  RequiredPermissions,
  PermissionFetcher,
} from '../types/permission.types';
import {
  checkPermissions,
  checkPermissionsDetailed,
  createPermissionCacheKey,
  hasPermission,
  getAllowedActions,
} from '../utils/permission.utils';

export interface UsePermissionsOptions {
  /** User's current permissions */
  permissions?: UserPermissions;

  /** Function to fetch permissions from API */
  fetchPermissions?: PermissionFetcher;

  /** Enable caching of permission checks (default: true) */
  enableCache?: boolean;

  /** Cache TTL in milliseconds (default: 5 minutes) */
  cacheTTL?: number;

  /** Default permission when check fails (default: false) */
  defaultPermission?: boolean;
}

/**
 * Hook for managing and checking user permissions
 *
 * @param options - Configuration options
 * @returns Permission checking utilities
 *
 * @example
 * ```typescript
 * const { checkPerms, isAllowed, hasAccess } = usePermissions({
 *   permissions: userPermissions,
 *   fetchPermissions: async () => await api.getUserPermissions(),
 * });
 *
 * // Synchronous check
 * if (checkPerms({ FX_Integration: ['read'] })) {
 *   // User has permission
 * }
 *
 * // Async check with auto-fetch
 * const allowed = await isAllowed({ FX_Integration: ['create'] });
 * ```
 */
export const usePermissions = (options: UsePermissionsOptions = {}) => {
  const {
    permissions: initialPermissions,
    fetchPermissions,
    enableCache = true,
    cacheTTL = 5 * 60 * 1000, // 5 minutes
    defaultPermission = false,
  } = options;

  const [permissions, setPermissions] = useState<UserPermissions | undefined>(
    initialPermissions
  );

  // Permission check cache
  const cache = useRef(
    new Map<
      string,
      {
        result: boolean;
        timestamp: number;
      }
    >()
  );

  /**
   * Get cached result if available and not expired
   */
  const getCachedResult = useCallback(
    (cacheKey: string): boolean | null => {
      if (!enableCache) return null;

      const cached = cache.current.get(cacheKey);
      if (!cached) return null;

      const now = Date.now();
      if (now - cached.timestamp > cacheTTL) {
        cache.current.delete(cacheKey);
        return null;
      }

      return cached.result;
    },
    [enableCache, cacheTTL]
  );

  /**
   * Set cached result
   */
  const setCachedResult = useCallback(
    (cacheKey: string, result: boolean): void => {
      if (!enableCache) return;

      cache.current.set(cacheKey, {
        result,
        timestamp: Date.now(),
      });
    },
    [enableCache]
  );

  /**
   * Clear permission cache
   */
  const clearCache = useCallback(() => {
    cache.current.clear();
  }, []);

  /**
   * Synchronously check if user has required permissions
   * Uses currently loaded permissions only (no fetch)
   */
  const checkPerms = useCallback(
    (
      requiredPermissions: RequiredPermissions,
      customPermissions?: UserPermissions
    ): boolean => {
      const permsToCheck = customPermissions || permissions;

      if (!permsToCheck || Object.keys(permsToCheck).length === 0) {
        return defaultPermission;
      }

      return checkPermissions(requiredPermissions, permsToCheck);
    },
    [permissions, defaultPermission]
  );

  /**
   * Asynchronously check permissions with auto-fetch fallback
   * If permissions not loaded, will attempt to fetch them
   */
  const isAllowed = useCallback(
    async (requiredPermissions: RequiredPermissions): Promise<boolean> => {
      // Check cache first
      const cacheKey = createPermissionCacheKey(requiredPermissions);
      const cachedResult = getCachedResult(cacheKey);
      if (cachedResult !== null) {
        return cachedResult;
      }

      let permsToCheck = permissions;

      // If permissions not available and fetcher provided, fetch them
      if (
        (!permsToCheck || Object.keys(permsToCheck).length === 0) &&
        fetchPermissions
      ) {
        try {
          permsToCheck = await fetchPermissions();
          setPermissions(permsToCheck);
        } catch (error) {
          console.warn('Error fetching permissions:', error);
          setCachedResult(cacheKey, defaultPermission);
          return defaultPermission;
        }
      }

      if (!permsToCheck || Object.keys(permsToCheck).length === 0) {
        setCachedResult(cacheKey, defaultPermission);
        return defaultPermission;
      }

      const result = checkPermissions(requiredPermissions, permsToCheck);
      setCachedResult(cacheKey, result);
      return result;
    },
    [
      permissions,
      fetchPermissions,
      defaultPermission,
      getCachedResult,
      setCachedResult,
    ]
  );

  /**
   * Check if user has a specific permission (resource + action)
   */
  const hasAccess = useCallback(
    (resource: string, action: string): boolean => {
      if (!permissions) return defaultPermission;
      return hasPermission(resource, action, permissions);
    },
    [permissions, defaultPermission]
  );

  /**
   * Get all allowed actions for a resource
   */
  const getActions = useCallback(
    (resource: string): string[] => {
      if (!permissions) return [];
      return getAllowedActions(resource, permissions);
    },
    [permissions]
  );

  /**
   * Check permissions with detailed result
   */
  const checkDetailed = useCallback(
    (requiredPermissions: RequiredPermissions) => {
      if (!permissions) {
        return {
          allowed: defaultPermission,
          missingPermissions: Object.keys(requiredPermissions).map((resource) => ({
            resource,
            actions: requiredPermissions[resource],
          })),
        };
      }

      return checkPermissionsDetailed(requiredPermissions, permissions);
    },
    [permissions, defaultPermission]
  );

  /**
   * Update permissions manually
   */
  const updatePermissions = useCallback(
    (newPermissions: UserPermissions) => {
      setPermissions(newPermissions);
      clearCache(); // Clear cache when permissions change
    },
    [clearCache]
  );

  return {
    permissions,
    checkPerms,
    isAllowed,
    hasAccess,
    getActions,
    checkDetailed,
    updatePermissions,
    clearCache,
  };
};
