import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/services/auth/useAuth';
import AuthGuard from './AuthGuard';
import RouteGuard from './RouteGuard';
import PermissionGuard from './PermissionGuard';

interface PrivateRouteProps {
    children: React.ReactNode;
    permissions?: {
        [key: string]: string[];
    };
    requireAuth?: boolean;
    isRouteGaurdReq?: boolean;
    isAuthGaurdReq?: boolean;
}

const PrivateRoute: React.FC<PrivateRouteProps> = ({
    children,
    permissions,
    requireAuth = true,
    isRouteGaurdReq,
    isAuthGaurdReq = true
}) => {
    const location = useLocation();
    const { isLoggedIn } = useAuth();

    // If authentication is not required, render children directly
    if (!requireAuth) {
        return <>{children}</>;
    }

    // If user is not logged in, redirect to login
    if (!isLoggedIn()) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // Wrap children with necessary guards
    let wrappedChildren = children;

    // Add auth guard
    if (isAuthGaurdReq) {
        wrappedChildren = <AuthGuard>{wrappedChildren}</AuthGuard>;
    }

    // Add permission guard if permissions are specified
    if (permissions) {
        wrappedChildren = (
            <PermissionGuard permissions={permissions ?? {}}>
                {wrappedChildren}
            </PermissionGuard>
        );
    }

    // Add route guard
    if (isRouteGaurdReq) {
        wrappedChildren = (
            <RouteGuard requiredPermissions={permissions}>
                {wrappedChildren}
            </RouteGuard>
        );
    }

    return <>{wrappedChildren}</>;
};

export default PrivateRoute;
