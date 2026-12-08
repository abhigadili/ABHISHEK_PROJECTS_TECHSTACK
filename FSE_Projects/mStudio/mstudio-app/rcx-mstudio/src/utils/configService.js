/**
 * Configuration service to fetch and manage application configuration
 */

// Cached configuration to avoid multiple requests
let configCache = null;

/**
 * Fetches the application configuration from the backend
 * @returns {Promise<Object>} Configuration object
 */
export const fetchConfig = async () => {
  // Return cached config if available
  if (configCache) {
    return configCache;
  }

  try {
    const response = await fetch('/config');
    
    if (!response.ok) {
      throw new Error(`Failed to fetch config: ${response.status} ${response.statusText}`);
    }
    
    configCache = await response.json();
    return configCache;
  } catch (error) {
    console.error('Error loading application configuration:', error);
    throw error;
  }
};

/**
 * Gets a specific configuration value
 * @param {string} key - Configuration key to retrieve
 * @param {any} defaultValue - Default value if key is not found
 * @returns {Promise<any>} Configuration value
 */
export const getConfigValue = async (key, defaultValue = null) => {
  const config = await fetchConfig();
  return config[key] !== undefined ? config[key] : defaultValue;
};

/**
 * Clears the configuration cache
 */
export const clearConfigCache = () => {
  configCache = null;
};

export default {
  fetchConfig,
  getConfigValue,
  clearConfigCache
};