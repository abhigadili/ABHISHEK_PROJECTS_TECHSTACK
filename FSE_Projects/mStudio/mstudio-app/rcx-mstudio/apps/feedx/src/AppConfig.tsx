import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { AppConfig, getAppConfig, loadAppConfig } from './services/configService';
import { useAppNavigate } from './hooks/useAppNavigate';
import { getRestUrl } from '@rcx-mstudio/shared-utils';
// Removed default config import to rely entirely on backend

interface Config {
  REST_URL: string;
  VERSION?: string;
  SPECIAL_FLAGS?: string;
  FX_METADATA_URL?: string;
  OKTA_ENABLED?: boolean;
  OKTA_LOGIN_URL?: string;
  FX_ROLE_PATTERN?: string;
  MAX_CONTROL_RATE?: number;
  TEMPLATE_TEST_FILE_SIZE?: number;
  INTEGRARTION_FILE_SIZE?: number;
  JWT_SECRET?: string;
  [key: string]: any; // Allow any other properties that might be in the config
}

interface AppContextProps {
  config: Config | null;
  isLoading: boolean;
  error: Error | null;
  appConfig: AppConfig;
  isLoggedIn: () => boolean;
  logoutUser: () => void;
  pathPermissionMap: Record<string, any>;
}

// const AppConfigContext = createContext<AppConfigContextType>({
//   config: null,
//   isLoading: true,
//   error: null,

// });

const AppContext = createContext<AppContextProps | undefined>(undefined);

// export const useAppConfig = () => useContext(AppConfigContext);

export const AppConfigProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  // Initialize with default values, will be replaced with backend config
  const [configData, setConfigData] = useState<Config>({
    REST_URL: getRestUrl(),
  });
  const [isLoading, setIsLoading] = useState(true); 
  const [error, setError] = useState<Error | null>(null);
  const [appConfig, setAppConfig] = useState(getAppConfig());
  const navigate = useAppNavigate();
  
  // Load configuration on component mount
  useEffect(() => {
    const fetchConfig = async () => {
      try {
        setIsLoading(true);
        await loadAppConfig(); // Load config from backend endpoint
        const updatedConfig = getAppConfig();
        setAppConfig(updatedConfig);
        
        // Update configData with values from the updated config
        setConfigData({
          REST_URL: updatedConfig.config.REST_URL || '',
          // Add other properties as necessary
          VERSION: updatedConfig.config.VERSION || '',
          SPECIAL_FLAGS: updatedConfig.config.SPECIAL_FLAGS || '',
          FX_METADATA_URL: updatedConfig.config.FX_METADATA_URL || '',
          OKTA_ENABLED: updatedConfig.config.OKTA_ENABLED || false,
          OKTA_LOGIN_URL: updatedConfig.config.OKTA_LOGIN_URL || '',
          OKTA_LOGOUT_URL: updatedConfig.config.OKTA_LOGOUT_URL || '',
          FX_ROLE_PATTERN: updatedConfig.config.FX_ROLE_PATTERN || '',
          MAX_CONTROL_RATE: updatedConfig.config.MAX_CONTROL_RATE || 4000,
          TEMPLATE_TEST_FILE_SIZE: updatedConfig.config.TEMPLATE_TEST_FILE_SIZE || 100,
          INTEGRARTION_FILE_SIZE: updatedConfig.config.INTEGRARTION_FILE_SIZE || 25600,
        });
        
        setError(null);
        console.log('App configuration loaded successfully');
      } catch (err) {
        console.error('Error loading config:', err);
        setError(err instanceof Error ? err : new Error('Failed to load configuration from backend'));
        // Don't set default values as we want to rely entirely on backend config
        // Show error UI instead
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchConfig();
  }, []);

  const isLoggedIn = useCallback((): boolean => {
    const token = sessionStorage.getItem('token');
    return !!token;
  }, []);

  const logoutUser = useCallback((): void => {
    sessionStorage.removeItem('token');
    navigate('/login');
  }, [navigate]);

  const valueContext = {
    isLoggedIn,
    logoutUser,
    pathPermissionMap: {}, // Add your permission map here
  };

  return (
    <AppContext.Provider
      value={{
        config: configData,
        isLoading,
        error,
        appConfig,
        ...valueContext,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAuthContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return context;
};
