/**
 * Permission map for path-action-permission structure
 * Example: { FX_Integration: ['read', 'create', 'update'] }
 */
export interface PathPermissionMap {
  [resource: string]: PathAction;
}

export interface PathAction {
  [action: string]: PathPermissions;
}

export interface PathPermissions {
  [permission: string]: string[];
}

/**
 * User permissions object
 * Structure: { resource: { action: boolean } }
 * Example: { FX_Integration: { read: true, create: true, update: false } }
 */
export interface UserPermissions {
  [resource: string]: {
    [action: string]: boolean;
  };
}

/**
 * Required permissions for a feature/route
 * Structure: { resource: actions[] }
 * Example: { FX_Integration: ['read'], User: ['create'] }
 */
export interface RequiredPermissions {
  [resource: string]: string[];
}

/**
 * Permission check result
 */
export interface PermissionCheckResult {
  allowed: boolean;
  missingPermissions?: {
    resource: string;
    actions: string[];
  }[];
}

/**
 * Permission fetcher function type
 */
export type PermissionFetcher = () => Promise<UserPermissions>;

/**
 * Permission cache entry
 */
export interface PermissionCacheEntry {
  key: string;
  result: boolean;
  timestamp: number;
}
