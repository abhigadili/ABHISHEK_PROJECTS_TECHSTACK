import {
  UserPermissions,
  RequiredPermissions,
  PermissionCheckResult,
} from '../types/permission.types';

/**
 * Check if user has all required permissions
 *
 * @param requiredPermissions - Object with resource: actions[] structure
 * @param userPermissions - User's current permissions
 * @returns boolean indicating if user has all required permissions
 *
 * @example
 * ```typescript
 * const hasAccess = checkPermissions(
 *   { FX_Integration: ['read', 'create'] },
 *   userPermissions
 * );
 * ```
 */
export const checkPermissions = (
  requiredPermissions: RequiredPermissions,
  userPermissions: UserPermissions
): boolean => {
  if (!userPermissions || Object.keys(userPermissions).length === 0) {
    return false;
  }

  for (const resource of Object.keys(requiredPermissions)) {
    const requiredActions = requiredPermissions[resource];

    // Check if user has all required actions for this resource
    const hasAllActions = requiredActions.every((action: string) => {
      return userPermissions[resource] && userPermissions[resource][action];
    });

    if (!hasAllActions) {
      return false;
    }
  }

  return true;
};

/**
 * Check permissions with detailed result
 *
 * @param requiredPermissions - Object with resource: actions[] structure
 * @param userPermissions - User's current permissions
 * @returns Detailed permission check result with missing permissions
 */
export const checkPermissionsDetailed = (
  requiredPermissions: RequiredPermissions,
  userPermissions: UserPermissions
): PermissionCheckResult => {
  if (!userPermissions || Object.keys(userPermissions).length === 0) {
    return {
      allowed: false,
      missingPermissions: Object.keys(requiredPermissions).map((resource) => ({
        resource,
        actions: requiredPermissions[resource],
      })),
    };
  }

  const missingPermissions: { resource: string; actions: string[] }[] = [];

  for (const resource of Object.keys(requiredPermissions)) {
    const requiredActions = requiredPermissions[resource];
    const missingActions: string[] = [];

    requiredActions.forEach((action: string) => {
      if (!userPermissions[resource] || !userPermissions[resource][action]) {
        missingActions.push(action);
      }
    });

    if (missingActions.length > 0) {
      missingPermissions.push({ resource, actions: missingActions });
    }
  }

  return {
    allowed: missingPermissions.length === 0,
    missingPermissions:
      missingPermissions.length > 0 ? missingPermissions : undefined,
  };
};

/**
 * Check if user has any of the specified permissions (OR logic)
 *
 * @param requiredPermissions - Array of permission objects
 * @param userPermissions - User's current permissions
 * @returns boolean indicating if user has at least one of the required permissions
 */
export const checkAnyPermission = (
  requiredPermissions: RequiredPermissions[],
  userPermissions: UserPermissions
): boolean => {
  return requiredPermissions.some((perms) =>
    checkPermissions(perms, userPermissions)
  );
};

/**
 * Create a cache key from a required permissions object
 *
 * @param requiredPermissions - Permission object to create key from
 * @returns String cache key
 */
export const createPermissionCacheKey = (
  requiredPermissions: RequiredPermissions
): string => {
  return JSON.stringify(requiredPermissions);
};

/**
 * Check if user has a specific permission
 *
 * @param resource - Resource name (e.g., 'FX_Integration')
 * @param action - Action name (e.g., 'read', 'create')
 * @param userPermissions - User's current permissions
 * @returns boolean indicating if user has the specific permission
 */
export const hasPermission = (
  resource: string,
  action: string,
  userPermissions: UserPermissions
): boolean => {
  return !!(
    userPermissions &&
    userPermissions[resource] &&
    userPermissions[resource][action]
  );
};

/**
 * Get all allowed actions for a specific resource
 *
 * @param resource - Resource name
 * @param userPermissions - User's current permissions
 * @returns Array of allowed action names
 */
export const getAllowedActions = (
  resource: string,
  userPermissions: UserPermissions
): string[] => {
  if (!userPermissions || !userPermissions[resource]) {
    return [];
  }

  return Object.keys(userPermissions[resource]).filter(
    (action) => userPermissions[resource][action]
  );
};

/**
 * Check if user is a super admin (has all permissions)
 *
 * @param userPermissions - User's current permissions
 * @param adminResources - List of admin-only resources to check
 * @returns boolean indicating if user is a super admin
 */
export const isSuperAdmin = (
  userPermissions: UserPermissions,
  adminResources: string[] = ['Admin', 'SuperAdmin']
): boolean => {
  return adminResources.some(
    (resource) => userPermissions && userPermissions[resource]
  );
};
