import React, { useState, useEffect, useRef, useCallback } from 'react';
import './AppLayout.css';
import { useAuth } from '@/hooks/useAuth';
import { useUtils } from '@/services/utils/useUtils';
import AppRoutes from '@/routes/AppRoutes';
import { useSelector } from 'react-redux';

const AppLayout: React.FC = () => {
  const [isSidebarOpen] = useState<boolean>(true);
  const { fetchUserPermissions } = useAuth();
  const { setSidebarState } = useUtils();
  const userPermissionsVal = useSelector(
    (state: any) => state.commonService?.permissions
  );
  const fetchPermRef = useRef(false);

  useEffect(() => {
    setSidebarState(true);
  }, [setSidebarState, isSidebarOpen]);

  const fetchPermissions = useCallback(async () => {
    if (
      !userPermissionsVal ||
      (userPermissionsVal && Object.keys(userPermissionsVal).length === 0)
    ) {
      fetchPermRef.current = true;
      try {
        await fetchUserPermissions();
      } catch (error) {
        fetchPermRef.current = false;
      }
    }
  }, [userPermissionsVal, fetchUserPermissions]);

  useEffect(() => {
    if (!fetchPermRef.current) {
      fetchPermissions();
    }
  }, [fetchPermissions]);

  return <AppRoutes />;
};

export default AppLayout;
