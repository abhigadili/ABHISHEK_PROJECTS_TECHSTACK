import React, { createContext, useContext, ReactNode } from 'react';
import { UserPermissions } from '../types/permission.types';
import { usePermissions, UsePermissionsOptions } from '../hooks/usePermissions';

interface PermissionContextValue {
  permissions: UserPermissions | undefined;
  checkPerms: (requiredPermissions: Record<string, string[]>) => boolean;
  isAllowed: (requiredPermissions: Record<string, string[]>) => Promise<boolean>;
  hasAccess: (resource: string, action: string) => boolean;
  getActions: (resource: string) => string[];
  updatePermissions: (newPermissions: UserPermissions) => void;
  clearCache: () => void;
}

const PermissionContext = createContext<PermissionContextValue | undefined>(
  undefined
);

export interface PermissionProviderProps extends UsePermissionsOptions {
  children: ReactNode;
}

/**
 * Permission provider that makes permissions available throughout the app
 *
 * @example
 * ```typescript
 * <PermissionProvider
 *   permissions={userPermissions}
 *   fetchPermissions={fetchUserPermissionsFromAPI}
 * >
 *   <App />
 * </PermissionProvider>
 * ```
 */
export const PermissionProvider: React.FC<PermissionProviderProps> = ({
  children,
  ...options
}) => {
  const permissionHook = usePermissions(options);

  return (
    <PermissionContext.Provider value={permissionHook}>
      {children}
    </PermissionContext.Provider>
  );
};

/**
 * Hook to access permission context
 *
 * @throws Error if used outside PermissionProvider
 *
 * @example
 * ```typescript
 * const { checkPerms, hasAccess } = usePermissionContext();
 *
 * if (checkPerms({ FX_Integration: ['read'] })) {
 *   // User has permission
 * }
 * ```
 */
export const usePermissionContext = (): PermissionContextValue => {
  const context = useContext(PermissionContext);

  if (context === undefined) {
    throw new Error(
      'usePermissionContext must be used within a PermissionProvider'
    );
  }

  return context;
};
