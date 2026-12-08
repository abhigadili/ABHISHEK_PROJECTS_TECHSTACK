import axios from 'axios';
import { getRestUrl } from '@rcx-mstudio/shared-utils';
// Removed static config import to rely entirely on backend endpoint

export interface AppConfig {
  config: {
    REST_URL?: string;
    LOGOUT_REDIRECT_URI?: string;
    VERSION?: string;
    SPECIAL_FLAGS?: string;
    FX_METADATA_URL?: string;
    OKTA_ENABLED?: boolean;
    OKTA_LOGIN_URL?: string;
    OKTA_LOGOUT_URL?: string;
    FX_ROLE_PATTERN?: string;
    MAX_CONTROL_RATE?: number;
    TEMPLATE_TEST_FILE_SIZE?: number;
    INTEGRARTION_FILE_SIZE?: number;
  };
}

// Initialize with empty config - will be populated from backend
let config: AppConfig = {
  config: {
    REST_URL: '',
    LOGOUT_REDIRECT_URI: '',
    VERSION: '',
    SPECIAL_FLAGS: '',
    FX_METADATA_URL: '',
    OKTA_ENABLED: false,
    OKTA_LOGIN_URL: '',
    OKTA_LOGOUT_URL: '',
    FX_ROLE_PATTERN: '',
    MAX_CONTROL_RATE: 4000, // Default value if not provided by backend
    TEMPLATE_TEST_FILE_SIZE: 100, // Default value if not provided by backend
    INTEGRARTION_FILE_SIZE: 25600, // Default value if not provided by backend
  },
};

// Load config from backend endpoint - no fallback to static config
export const loadAppConfig = async (): Promise<void> => {
  try {
    
    const configUrl = `${getRestUrl()}/config`;
    
    const response: any = await axios.get(configUrl);
    if (response.data) {
      // Replace the entire config with values from the backend
      config = {
        config: {
          REST_URL: response.data.OKTA_LOGIN_URL || '',
          LOGOUT_REDIRECT_URI: response.data.OKTA_POST_LOGOUT_REDIRECT_URI || '',
          VERSION: response.data.VERSION || '',
          SPECIAL_FLAGS: response.data.SPECIAL_FLAGS || '',
          FX_METADATA_URL: response.data.FX_METADATA_URL || '',
          OKTA_ENABLED: response.data.OKTA_ENABLED || false,
          OKTA_LOGIN_URL: response.data.OKTA_LOGIN_URL || '',
          OKTA_LOGOUT_URL: response.data.OKTA_LOGOUT_URL || '',
          FX_ROLE_PATTERN: response.data.FX_ROLE_PATTERN || '',
          MAX_CONTROL_RATE: response.data.MAX_CONTROL_RATE || 4000,
          TEMPLATE_TEST_FILE_SIZE: response.data.TEMPLATE_TEST_FILE_SIZE || 100,
          INTEGRARTION_FILE_SIZE: response.data.INTEGRARTION_FILE_SIZE || 25600,
        }
      };
      console.log('Configuration loaded successfully from backend endpoint');
    } else {
      throw new Error('Empty configuration received from backend');
    }
  } catch (error) {
    console.error('Failed to load config from backend:', error);
    throw error; // Re-throw since we have no fallback
  }
};

export const getAppConfig = (): AppConfig => {
  return config;
};
