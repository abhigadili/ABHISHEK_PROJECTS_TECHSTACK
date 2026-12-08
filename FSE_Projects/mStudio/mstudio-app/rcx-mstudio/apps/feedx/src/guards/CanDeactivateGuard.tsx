import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDeactivate } from '@/hooks/useDeactivate';
import { useAppNavigate } from '@/hooks/useAppNavigate';

interface CanDeactivateGuardProps {
  children: React.ReactNode;
  canDeactivate: () => boolean | Promise<boolean>;
}

const CanDeactivateGuard: React.FC<CanDeactivateGuardProps> = ({
  children,
  canDeactivate,
}) => {
  const navigate = useAppNavigate();
  const locationRef = useLocation();

  // Use the deactivate hook
  useDeactivate({ canDeactivate });

  // Check if we should bypass the guard
  const shouldBypassGuard = () => {
    const finalUrl = locationRef.pathname;
    if (finalUrl === '/login' || finalUrl === '/logout') {
      return true;
    }

    const state = locationRef.state as { disableDeactivateGuard?: boolean };
    return state?.disableDeactivateGuard || false;
  };

  // If we should bypass the guard, render children directly
  if (shouldBypassGuard()) {
    return <>{children}</>;
  }

  // Otherwise, add history state and render children
  React.useEffect(() => {
    history.pushState(null, '', location.href);
  }, [location.href]);

  return <>{children}</>;
};

export default CanDeactivateGuard;
