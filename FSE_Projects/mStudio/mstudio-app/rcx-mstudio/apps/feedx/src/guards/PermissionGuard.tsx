import React from 'react';
import { Navigate } from 'react-router-dom';
import { useUtils } from '@/services/utils/useUtils';

interface PermissionGuardProps {
  children: React.ReactNode;
  permissions: {
    [key: string]: string[];
  };
}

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

export default PermissionGuard;
