import { useState, useEffect } from 'react';
import { useAuth } from '../services/auth/useAuth';
import { useUiConfig } from '../services/ui-config/useUiConfig';
import { useUtils } from '../services/utils/useUtils';
import { useDynamicPipe } from '../services/dynamic-pipe/useDynamicPipe';

export const useUserProfile = () => {
  const [config, setConfig] = useState<any>([]);
  const [userProfile, setUserProfile] = useState<any>({});
  const [profileImgText, setProfileImgText] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const { getUser } = useAuth();
  const { getGridViewConfig } = useUiConfig();
  const { getUserName } = useUtils();
  const { pipes } = useDynamicPipe();

  useEffect(() => {
    const loadUserProfile = async () => {
      try {
        setIsLoading(true);
        
        // Load UI configuration
        const uiConfig = await getGridViewConfig('userprofile');
        setConfig(uiConfig || []);
        
        // Get user details
        const userDetails = await getUser('userProfile');
        
        // Get last API access time
        const lastAPIAccess = sessionStorage.getItem('lastAPIAccess');
        const lastAccess = lastAPIAccess && pipes
          ? pipes.longDateTimeFormat(lastAPIAccess)
          : '';
        
        // Extract user info
        const { login, email } = userDetails || { login: '', email: '' };
        
        // Set user profile data
        setUserProfile({
          firstName: login,
          email: email,
          lastAccess: lastAccess,
        });
        
        // Set profile image text
        const result = getUserName('false');
        if (result && Object.keys(result).length) {
          setProfileImgText(result.profileImgText);
        }
        
        setError(null);
      } catch (err) {
        console.error('Error loading user profile:', err);
        setError('Failed to load user profile');
      } finally {
        setIsLoading(false);
      }
    };

    loadUserProfile();
  }, [getUser]);

  return {
    config,
    userProfile,
    profileImgText,
    isLoading,
    error
  };
};
