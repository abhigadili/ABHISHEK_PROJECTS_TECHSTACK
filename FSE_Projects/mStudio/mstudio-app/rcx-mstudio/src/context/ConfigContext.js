import React, { createContext, useState, useContext, useEffect } from 'react';
import { fetchConfig } from '../utils/configService';
// Import any default config values if needed for fallbacks
import defaultConfig from '../../apps/feedx/src/config';

// Create the context
const ConfigContext = createContext(null);

/**
 * Provider component for configuration context
 * This makes configuration available throughout the application
 */
export const ConfigProvider = ({ children }) => {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load configuration on initial render
  const loadConfig = async () => {
    try {
      setLoading(true);
      const configData = await fetchConfig();
      setConfig(configData);
      setError(null);
      console.log('Configuration loaded successfully from backend');
      return configData;
    } catch (err) {
      console.error('Failed to load application configuration from endpoint:', err);
      console.warn('Using default configuration as fallback');
      setConfig(defaultConfig);
      setError('Using local configuration (could not connect to backend)');
      return defaultConfig;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConfig();
  }, []);

  // Context value object that will be available to consumers
  const contextValue = {
    config,
    loading,
    error,
    // Allow consumers to refresh the configuration if needed
    refreshConfig: loadConfig,
    // Helper to get a specific config value with optional default
    getConfigValue: (key, defaultValue = null) => {
      return config && config[key] !== undefined ? config[key] : defaultValue;
    }
  };

  return (
    <ConfigContext.Provider value={contextValue}>
      {children}
    </ConfigContext.Provider>
  );
};

/**
 * Custom hook to use the config throughout the application
 * @returns {Object} The config context value
 */
export const useConfig = () => {
  const context = useContext(ConfigContext);
  if (context === null) {
    throw new Error('useConfig must be used within a ConfigProvider');
  }
  return context;
};

export default ConfigContext;
