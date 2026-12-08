import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/services/auth/useAuth';
import { useUtils } from '@/services/utils/useUtils';
import { useSelector } from 'react-redux';
import { RootState } from '@/redux/store';

interface RouteGuardProps {
  children: React.ReactNode;
  requiredPermissions?: {
    [key: string]: string[];
  };
}

const RouteGuard: React.FC<RouteGuardProps> = ({ children }) => {
  const { pathPermissionMap } = useAuth();
  const { isAllowed, checkEdit } = useUtils();
  const location = useLocation();

  const [hasPermission, setHasPermission] = useState<null | boolean>(null);
  const userPermissions = useSelector(
    (state: any) => {return state.commonService?.permissions;
    }
  );
  const authState = useSelector((state: RootState) => state.auth);
  
  // Direct check for authentication without circular dependencies
  const checkLoggedIn = () => {
    const tokenFromRedux = authState?.token;
    const tokenFromSession = sessionStorage.getItem('token');
    return !!(tokenFromRedux || tokenFromSession);
  };

  // Use useRef to track if we've already run the permissions check
  const permissionCheckRun = React.useRef(false);

  useEffect(() => {
    // Skip multiple permission checks for the same path
    if (permissionCheckRun.current) return;
    
    const checkPermissions = async () => {
      if (!checkLoggedIn()) {
        setHasPermission(false);
        return;
      }

      // Mark that we've run permissions check for this component instance
      permissionCheckRun.current = true;

      // Default to allowing access while checking permissions
      setHasPermission(true);

      try {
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

        const requiredPerms =
          pathPermissionMap[path as keyof typeof pathPermissionMap]?.[action];
        if (requiredPerms) {
          const allowed = await isAllowed(requiredPerms);
          setHasPermission(allowed);
          return;
        }

        // If no specific permissions found, default to allowing access
        // This makes the guard more permissive
        setHasPermission(true);
      } catch (error) {
        console.error('Error checking permissions:', error);
        // On error, default to allowing access to avoid locking users out
        setHasPermission(true);
      }
    };
    // Call checkPermissions even if userPermissions is not yet loaded from the store
    // This ensures that after a page reload we try to check permissions
    checkPermissions();
    
    // If permissions are not loaded, set a timer to fetch them
    if (!userPermissions || Object.keys(userPermissions).length === 0) {
      const timer = setTimeout(() => {
        // If after a delay we still don't have permissions but user is authenticated,
        // allow access to improve user experience
        if (checkLoggedIn() && hasPermission === null) {
          setHasPermission(true);
        }
      }, 500); // Give a short delay for permissions to load
      
      return () => clearTimeout(timer);
    }
  // Only depend on location.pathname and authentication state
  // Remove other dependencies to prevent continuous rechecking
  }, [location.pathname, authState?.token]);

  // Direct check for authentication
  const isAuthenticated = !!(authState?.token || sessionStorage.getItem('token'));

  // If authenticated but permissions are still loading, show the page
  // This improves the user experience after a page refresh
  if (hasPermission === null) {
    if (isAuthenticated) {
      console.log('Permissions loading, but user is authenticated. Showing route.');
      return <>{children}</>;
    }
    return null; // or a spinner
  }

  if (
    !hasPermission &&
    userPermissions &&
    Object.keys(userPermissions).length > 0
  ) {
    // if (location.pathname === '/') {
    //   return <Navigate to="/dashboard" replace />;
    // }
    // return false;
    // return location.pathname === '/'
    //   ? <Navigate to="/dashboard" replace />
    //   : <Navigate to="/logout" replace />;
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

export default RouteGuard;
