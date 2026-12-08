import React, { ReactNode, useEffect, useState } from 'react';
import { Navigate, useLocation, useParams } from 'react-router-dom';
import { useMemberAccount } from '../hooks/useMemberAccount';
import { useAuth } from '@/hooks';

interface RouteGuardProps {
  children: ReactNode
}

const RouteGuard: React.FC<RouteGuardProps> = ({ children }) => {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const { isAllowed, pathPermissionMap } = useMemberAccount();
  const { isLoggedIn } = useAuth();
  const location = useLocation();
  const params = useParams();

  useEffect(() => {
    const checkPermission = async () => {
      if (!isLoggedIn()) {
        setHasPermission(false);
        return;
      }

      // Extract path from location
      const path = location.pathname.replace(/\/\d+/g, '/:id').split('/').pop() || '';
      const cleanedPath = path.replace(':id', '');

      // Get permission models
      const model = (pathPermissionMap as any)[cleanedPath];
      const mcpModel = (pathPermissionMap as any)['main-ui'];

      try {
        // First check main UI permission
        const hasMainUIPermission = await isAllowed(mcpModel);
        if (!hasMainUIPermission) {
          setHasPermission(false);
          return
        }

        // Then check specific route permission
        const hasRoutePermission = await isAllowed(model);
        setHasPermission(hasRoutePermission);
      } catch (error) {
        console.error('Error checking permissions:', error);
        setHasPermission(false);
      }
    }

    checkPermission();
  }, [location.pathname, isLoggedIn, isAllowed, pathPermissionMap])

  // Show loading while checking permissions
  if (hasPermission === null) {
    return <div>Loading...</div>
  }

  // Redirect if no permission
  if (!hasPermission) {
    const id = params.id;
    if (id) {
      return <Navigate to={`/mcp/account/${id}`} replace />
    } else {
      return <Navigate to="/mcp/dashboard" replace />
    }
  }

  return <>{children}</>
}

export { RouteGuard }
