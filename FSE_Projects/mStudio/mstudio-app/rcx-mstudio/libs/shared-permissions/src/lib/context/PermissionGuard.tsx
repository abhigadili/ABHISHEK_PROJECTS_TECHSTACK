import React from 'react';
import { Navigate } from 'react-router-dom';
import { RequiredPermissions } from '../types/permission.types';
import { checkPermissions } from '../utils/permission.utils';

export interface PermissionGuardProps {
  /** Content to render if user has permissions */
  children: React.ReactNode;

  /** Required permissions to access this content */
  requiredPermissions: RequiredPermissions;

  /** User's current permissions */
  userPermissions: Record<string, Record<string, boolean>>;

  /** Fallback path to redirect to if no permission (default: '/dashboard') */
  fallbackPath?: string;

  /** Custom fallback component instead of redirect */
  fallbackComponent?: React.ReactNode;
}

/**
 * Permission guard component that protects content based on user permissions
 *
 * @example
 * ```typescript
 * <PermissionGuard
 *   requiredPermissions={{ FX_Integration: ['read', 'create'] }}
 *   userPermissions={currentUserPermissions}
 * >
 *   <ProtectedContent />
 * </PermissionGuard>
 * ```
 */
export const PermissionGuard: React.FC<PermissionGuardProps> = ({
  children,
  requiredPermissions,
  userPermissions,
  fallbackPath = '/dashboard',
  fallbackComponent,
}) => {
  const hasPermission = checkPermissions(
    requiredPermissions,
    userPermissions
  );

  if (!hasPermission) {
    if (fallbackComponent) {
      return fallbackComponent as React.ReactElement;
    }
    return <Navigate to={fallbackPath} replace />;
  }

  return children as React.ReactElement;
};

export default PermissionGuard;
