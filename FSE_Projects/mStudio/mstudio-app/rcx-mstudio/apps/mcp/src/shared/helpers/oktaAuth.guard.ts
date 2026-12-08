import { useAuth } from '../../hooks/useAuth';
import { useState, useEffect } from 'react';

/**
 * Okta Guard utility
 * Checks OKTA configuration and redirects to Okta authentication if enabled
 */
export const useOktaGuard = () => {
  const { fetchServerInfo } = useAuth();
  const [oktaEnabled, setOktaEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    const checkOktaStatus = async () => {
      try {
        const cfg = await fetchServerInfo();
        if (cfg && cfg.OKTA_ENABLED === false) {
          setOktaEnabled(false);
        } else {
          setOktaEnabled(true);
          
          // Redirect to Okta authentication
          if (cfg.OKTA_AUTH_URL && cfg.OKTA_CLIENT_ID && cfg.OKTA_REDIRECT_URI) {
            const scope = cfg.OKTA_AUTH_SCOPE || 'openid profile offline_access';
            window.location.href =
              `${cfg.OKTA_AUTH_URL}?response_type=code&repsonse_mode=query&scope=${scope}` +
              `&client_id=${cfg.OKTA_CLIENT_ID}&redirect_uri=${cfg.OKTA_REDIRECT_URI}&state=test`;
          }
        }
      } catch (error) {
        console.error('Error fetching server info for Okta check:', error);
        setOktaEnabled(false);
      }
    };

    checkOktaStatus();
  }, [fetchServerInfo]);

  const canActivate = (): boolean => {
    if (oktaEnabled === null) {
      return false; // Still loading
    }
    return oktaEnabled === false;
  };

  return { canActivate, oktaEnabled };
};

export default useOktaGuard;

