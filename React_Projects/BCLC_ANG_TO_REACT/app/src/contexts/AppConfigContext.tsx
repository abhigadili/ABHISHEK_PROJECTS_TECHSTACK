import { createContext, ReactNode, useEffect, useState } from 'react';
import axios from 'axios';
import { environment } from '../environments/environment';

interface AppConfig {
  REST_URL: string;
  RC_REST_URL: string;
}

interface AppConfigContextType {
  config: AppConfig;
}

export const AppConfigContext = createContext<AppConfigContextType | undefined>(undefined);

interface AppConfigProviderProps {
  children: ReactNode;
}

export const AppConfigProvider = ({ children }: AppConfigProviderProps) => {
  const [config, setConfig] = useState<AppConfig>({
    REST_URL: environment.REST_URL,
    RC_REST_URL: '',
  });

  useEffect(() => {
    const initializeConfig = async () => {
      try {
        const response: any = await axios.get(`${environment.REST_URL}/init`);
        setConfig(prevConfig => ({
          ...prevConfig,
          ...response.data,
        }));
      } catch (error) {
        console.error('Failed to initialize config:', error);
      }
    };

    initializeConfig();
  }, []);

  return (
    <AppConfigContext.Provider value={{ config }}>
      {children}
    </AppConfigContext.Provider>
  );
};