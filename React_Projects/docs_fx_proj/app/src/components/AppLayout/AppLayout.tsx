import React, { useState, useEffect, useRef } from 'react';
import './AppLayout.css';
import { useAuth } from '@/hooks/useAuth';
import { useUtils } from '@/services/utils/useUtils';
import AppRoutes from '@/routes/AppRoutes';
import HeaderAndSidebar from '../HeaderAndSidebar/HeaderAndSidebar';
import { useSelector } from 'react-redux';

const AppLayout: React.FC = () => {
  const [isSidebarOpen] = useState<boolean>(true);
  const { isLoggedIn, fetchUserPermissions } = useAuth();
  const { setSidebarState } = useUtils();
  const isSidebarOpened = useSelector((state: any) => state.auth?.isSideBarOpened);
  const userPermissionsVal = useSelector((state: any) => state.commonService?.permissions);
  const fetchPermRef = useRef(false);
  const loggedIn = isLoggedIn();

  useEffect(() => {
    // Set initial sidebar state
    setSidebarState(true);
  }, [setSidebarState, isSidebarOpen]);

  const fetchPermissions = async () => {
    if (!userPermissionsVal || (userPermissionsVal && Object.keys(userPermissionsVal).length === 0) && loggedIn) {
      fetchPermRef.current = true;
      try {
        await fetchUserPermissions();
      }
      catch (error) {
        fetchPermRef.current = false;
      }
    }
  };

  useEffect(() => {
    if (!fetchPermRef.current && loggedIn) {
      fetchPermissions();
    }
  }, [loggedIn]);


  return (
    <div className="app-container">

      {isLoggedIn() && (
        <HeaderAndSidebar />
      )}

      {!isLoggedIn() ? (
        <AppRoutes></AppRoutes>
      ) : (
        <div className={`menu-container ${isSidebarOpened ? 'ml-[14rem]' : 'ml-[4rem]'}`}>

          <main className={`content ${!isSidebarOpened ? "drawerWidth" : ""}`}>
            <AppRoutes></AppRoutes>
          </main>
        </div>
      )}
    </div>
  );
};

export default AppLayout;