import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/services/auth/useAuth';
import { useUtils } from '@/services/utils/useUtils';
import { useSelector } from 'react-redux';

interface RouteGuardProps {
  children: React.ReactNode;
  requiredPermissions?: {
    [key: string]: string[];
  };
}

const RouteGuard: React.FC<RouteGuardProps> = ({ children }) => {
  const { pathPermissionMap, isLoggedIn } = useAuth();
  const { isAllowed, checkEdit } = useUtils();
  const location = useLocation();

  const [hasPermission, setHasPermission] = useState<null | boolean>(null);
  const userPermissions = useSelector((state: any) => state.commonService?.permissions);

  useEffect(() => {
    const checkPermissions = async () => {
      if (!isLoggedIn()) {
        setHasPermission(false);
        return;
      }

      const hasUIPerm = await isAllowed({ FX_UI: ['read'] });
      if (!hasUIPerm) {
        setHasPermission(false);
        return;
      }

      let path = location.pathname.split('/')[1];
      let action = location.pathname.split('/')[2] || 'list';

      if (path === 'run-history') {
        path = 'runhistory';
        action = 'list';
      }

      if (path === 'edit') {
        const id = location.pathname.split('/')[3] || '';
        const canEdit = await checkEdit(path, id);
        setHasPermission(!!canEdit);
        return;
      }

      const requiredPerms = pathPermissionMap[path as keyof typeof pathPermissionMap]?.[action];
      if (requiredPerms) {
        const allowed = await isAllowed(requiredPerms);
        setHasPermission(allowed);
        return;
      }

      setHasPermission(false); // default deny
    };
    if (userPermissions && Object.keys(userPermissions).length > 0) {
      checkPermissions();
    }
  }, [location.pathname, isLoggedIn, isAllowed, pathPermissionMap, checkEdit, userPermissions]);

  // Loading state
  if (hasPermission === null) return null; // or a spinner

  if (!hasPermission && userPermissions && Object.keys(userPermissions).length > 0) {
    // if (location.pathname === '/') {
    //   return <Navigate to="/dashboard" replace />;
    // }
    // return false;
    // return location.pathname === '/'
    //   ? <Navigate to="/dashboard" replace />
    //   : <Navigate to="/logout" replace />;
    return <Navigate to="/dashboard" replace />
  }

  return <>{children}</>;
};

export default RouteGuard;
