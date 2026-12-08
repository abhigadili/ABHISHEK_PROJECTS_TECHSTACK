import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useAuth } from '@/services/auth/useAuth';
import { setPermissions } from '@/redux/slices/commonServiceSlice';

/**
 * PermissionInitializer component ensures the commonService.permissions
 * are loaded early in the application lifecycle
 */
const PermissionInitializer: React.FC = () => {
  const dispatch = useDispatch();
  const auth = useAuth();
  
  useEffect(() => {
    const initPermissions = async () => {
      // Only try to initialize if the user is logged in
      if (auth.isLoggedIn()) {
        try {
          // Note: fetchUserPermissions will get them from the API and
          // return the permissions object
          const permissions = await auth.fetchUserPermissions();
          
          // Dispatch action to store permissions in Redux
          // console.log('PermissionInitializer: Setting permissions in Redux:', permissions);
          dispatch(setPermissions({ permissions }));
      
          // Log to check if dispatch was successful
          // console.log('PermissionInitializer: Permissions dispatched to Redux store');
        } catch (error) {
          console.error('PermissionInitializer: Failed to initialize permissions:', error);
        }
      } else {
        console.log('PermissionInitializer: User not logged in, skipping permission initialization');
      }
    };
    
    // Call the initialization function
    initPermissions();
  }, []); // Empty dependency array ensures this runs only once on mount
  
  // This component doesn't render anything
  return null;
};

export default PermissionInitializer;