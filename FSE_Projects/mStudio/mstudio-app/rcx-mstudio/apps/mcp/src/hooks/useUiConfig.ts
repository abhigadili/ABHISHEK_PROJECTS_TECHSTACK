import { useCallback, useEffect, useRef, useState } from 'react';
import { createServiceHook } from '@rcx-mstudio/shared-services';
import { AxiosResponse } from 'axios';
import axiosInstance from '../services/http/axiosInstance';
import { useAuth } from './useAuth';
import { useAlert } from './useAlert';
import { UiConfig, CurrencyMap } from '../types/models';
import { useAppSelector, useAppDispatch } from '../store/hooks';

// Load JSON via require so webpack and TS resolve without resolveJsonModule/build-context issues
const currencyMapData = require('../shared/config/currency-map.json') as CurrencyMap;
const demo = require('../shared/config/sev/config.json') as UiConfig;
import {
  setConfig as setConfigAction,
  setOrg as setOrgAction,
  setPlat as setPlatAction,
  setSnap as setSnapAction,
} from '../store/slices/uiConfigSlice';
import { getRestUrl } from '@rcx-mstudio/shared-utils';

const uiConfigMethods = {
  getConfigByAPI: async (axios: any, { org, plat, configSchema, configId }: any) => {
    let url: string;
    
    // If we have URL parameters, use them to construct the API endpoint
    if (configSchema && configId) {
      // Map schema to appropriate endpoint and select parameter
      const schemaConfigMap: Record<string, { endpoint: string; select: string }> = {
        'mcpuideployedconfigs': { endpoint: 'mcpuideployedconfigs', select: 'deployedConfig' },
        'mcpuiconfigs': { endpoint: 'mcpuiconfigs', select: 'draftConfig' },
        'mcpuipublishedconfigs': { endpoint: 'mcpuipublishedconfigs', select: 'publishedConfig' }
      };
      
      const config = schemaConfigMap[configSchema] || { endpoint: 'mcpuideployedconfigs', select: 'deployedConfig' };
      url = `api/${config.endpoint}/${configId}?select=${config.select}`;
    } else {
      // Default behavior - pass org and plat as query parameters to help backend with fallback
      url = `api/mcpuideployedconfigs?select=deployedConfig&org=${org || 'demo'}&plat=${plat || ''}`;
    }
    
    const response: AxiosResponse<any> = await axios.get(url);
    return response.data;
  },
};

const useUiConfigService = createServiceHook(
  { basePath: 'api/', axiosInstance },
  uiConfigMethods
);

export const useUiConfig = () => {
  const dispatch = useAppDispatch();
  // const config = useAppSelector((state) => state.uiConfig.config);
  const config: any = demo;
  const org = useAppSelector((state) => state.authMcp.orgName);
  const plat = useAppSelector((state) => state.uiConfig.plat);
  const snap = useAppSelector((state) => state.uiConfig.snap);
  const [configPromise, setConfigPromise] = useState<Promise<any> | null>(null);
  
  // Track initialization state to prevent infinite loops
  const isInitializingRef = useRef<boolean>(false);
  const hasAttemptedLoadRef = useRef<boolean>(false);
  const configInitializedRef = useRef<boolean>(false);

  // URL parameters for config fetching
  const configSchemaRef = useRef<string | null>(null);
  const configIdRef = useRef<string | null>(null);
  const [configChange, setConfigChange] = useState<any>(false);

  const REST_URL = getRestUrl();
  const baseUrl: string = REST_URL;

  const { isLoggedIn, fetchServerInfo } = useAuth();
  const { errorAlert } = useAlert();
  const { getConfigByAPI: getConfigByAPIService } = useUiConfigService();

  // Reset config
  const resetConfig = useCallback((): void => {
    dispatch(setConfigAction(demo));
    setConfigPromise(null);
    // Always reset snap object after login to force a fresh fetch
    dispatch(setSnapAction({ org: null, plat: null }));
    // Reset refs to allow config to be reloaded
    isInitializingRef.current = false;
    hasAttemptedLoadRef.current = false;
    configInitializedRef.current = false;
    setConfigChange(false);
  }, [dispatch]);

  // Method to set URL parameters for config fetching
  const setConfigParams = useCallback((schema: string, id: string): void => {
    configSchemaRef.current = schema;
    configIdRef.current = id;
    // Reset config to force refetch with new parameters
    resetConfig();
  }, [resetConfig]);

  // Get config by API
  const getConfigByAPI = useCallback(async (): Promise<any> => {
    return await getConfigByAPIService({ 
      org, 
      plat, 
      configSchema: configSchemaRef.current, 
      configId: configIdRef.current 
    });
  }, [org, plat, getConfigByAPIService]);

  // Import config
  const importConfig = useCallback(async (): Promise<UiConfig> => {
    if (!isLoggedIn()) {
      return config;
    }

    // Check if config is already loaded
    const currentConfig = config;
    if (Object.keys(currentConfig).length > 0) {
      return currentConfig;
    }

    // Prevent multiple simultaneous requests
    if (configPromise) {
      return configPromise;
    }

    // Prevent retrying if we've already attempted and failed
    if (hasAttemptedLoadRef.current && !configInitializedRef.current) {
      return currentConfig;
    }

    hasAttemptedLoadRef.current = true;
    const promise = fetchConfig();
    setConfigPromise(promise);

    try {
      const result = await promise;
      if (Object.keys(result).length > 0) {
        configInitializedRef.current = true;
      }
      return result;
    } finally {
      setConfigPromise(null);
    }
  }, [isLoggedIn, config, configPromise]);

  // Fetch config
  const fetchConfig = useCallback(async (): Promise<UiConfig> => {
    try {
      // Get config from API (backend handles fallback to file if needed)
      const result = await getConfigByAPI();
      
      let parsedConfig = null;
      
      // Handle different response formats based on whether we're fetching by ID or query
      if (configSchemaRef.current && configIdRef.current) {
        // When fetching by ID, expect a single object response
        const configPropertyMap: Record<string, string> = {
          'mcpuideployedconfigs': 'deployedConfig',
          'mcpuiconfigs': 'draftConfig',
          'mcpuipublishedconfigs': 'publishedConfig'
        };
        
        const configProperty = configPropertyMap[configSchemaRef.current] || 'deployedConfig';
        
        if (result && result[configProperty] && result[configProperty].config) {
          parsedConfig = JSON.parse(result[configProperty].config);
        }
      } else {
        // Handle array response from backend and use the first object (original behavior)
        if (Array.isArray(result) && result.length > 0 && result[0]?.deployedConfig?.config) {
          parsedConfig = JSON.parse(result[0].deployedConfig.config);
        }
      }
      
      if (parsedConfig) {
        dispatch(setConfigAction(parsedConfig));
        configInitializedRef.current = true;
        setConfigChange(parsedConfig);
        return parsedConfig;
      }
      
      // If we get here, something went wrong with the API response
      console.error('Invalid config format received from API');
      dispatch(setConfigAction(demo));
      if (isLoggedIn()) {
        errorAlert('Unable to load config');
      }
      return demo;
    } catch (error) {
      console.error('Config import error from API:', error);
      dispatch(setConfigAction(demo));
      if (isLoggedIn()) {
        errorAlert('Unable to load config');
      }
      return demo;
    }
  }, [getConfigByAPI, isLoggedIn, errorAlert, dispatch]);

  // Initialize config
  const init = useCallback(async (): Promise<UiConfig> => {
    // Prevent multiple simultaneous initializations
    if (isInitializingRef.current) {
      return config;
    }

    // Check if config is already loaded
    const currentConfig = config;
    if (Object.keys(currentConfig).length > 0) {
      configInitializedRef.current = true;
      return currentConfig;
    }

    // If we've already attempted and failed, don't retry
    if (hasAttemptedLoadRef.current && !configInitializedRef.current) {
      return currentConfig;
    }

    isInitializingRef.current = true;
    try {
      const data = await fetchServerInfo();
      if (data && data.MCP_PLATFORM) {
        if (data.MCP_PLATFORM === plat) {
          isInitializingRef.current = false;
          return currentConfig;
        }
        dispatch(setPlatAction(data.MCP_PLATFORM));
      }
      const result = await importConfig();
      isInitializingRef.current = false;
      return result;
    } catch (error) {
      console.error('Error initializing config:', error);
      isInitializingRef.current = false;
      return currentConfig;
    }
  }, [config, plat, fetchServerInfo, importConfig, dispatch]);

  // Get list view config
  const getListViewConfig = useCallback(async (path: string): Promise<any> => {
    if(!config || (config && Object.keys(config).length === 0)){
      await importConfig();
    }
    const pathConfig = config[path];
    let result = pathConfig && pathConfig.listview ? pathConfig.listview : { data: [] };
    return result;
  }, [importConfig, config]);

  // Get list view row filters
  const getListViewRowFilters = useCallback((path: string): any[] => {
    const pathConfig = config[path];
    let result = pathConfig && pathConfig.listview;
    result = typeof result === 'object' ? result['row-filters'] : [];
    return result || [];
  }, [config]);

  // Get add points config
  const getAddPointsConfig = useCallback((path: string): any => {
    const pathConfig = config[path];
    const result = pathConfig && pathConfig['add-points'] ? pathConfig['add-points'] : {};
    return result || {};
  }, [config]);

  // Get banner template
  const getBannerTemplate = useCallback(async (): Promise<any> => {
    await importConfig();
    return config['banner'] && config['banner']['activity-template'];
  }, [importConfig, config]);

  // Get discreet check
  const getDiscreetCheck = useCallback((): any => {
    return config && config['discreetCheck'] && config['discreetCheck']['activity-template'] || {};
  }, [config]);

  // Get adjust tier config
  const getAdjustTierConfig = useCallback((path: string): any => {
    const pathConfig = config[path];
    const result = pathConfig && pathConfig['adjust-tier'] ? pathConfig['adjust-tier'] : {};
    return result || {};
  }, [config]);

  // Get member search config
  const getMemberSearchConfig = useCallback(async (): Promise<any> => {
    await importConfig();
    return config['member-search'];
  }, [importConfig, config]);

  // Get activity template
  const getActivityTemplate = useCallback((view: string, type: string): any => {
    return config[view][type]['activity-template'];
  }, [config]);

  // Get currency map
  const getCurrencyMap = useCallback((): CurrencyMap => {
    return currencyMapData;
  }, []);

  // Get member merge config
  const getMemberMergeConfig = useCallback((): any => {
    return config['member-merge'] || {};
  }, [config]);

  // Get config by name
  const getConfig = useCallback(async (name: string): Promise<any> => {
    // await importConfig();
    if(!config || (config && Object.keys(config).length === 0)){
      await importConfig();
    }
    return config[name] || {};
  }, [importConfig, config]);

  // Get record config
  const getRecordConfig = useCallback((path: string): any => {
    return config[path] && config[path]['record-details'] || { data: [], name: '', showpopup: '' };
  }, [config]);

  // Get decimal config
  const getDecConf = useCallback((): any => {
    return config['dec-conf'];
  }, [config]);

  // Get currency decimal config
  const getCurrDecConf = useCallback((): any => {
    return config['curr-dec-conf'];
  }, [config]);

  // Get zero decimal config
  const getZeroDecConf = useCallback((): any => {
    return config['zero-dec-conf'];
  }, [config]);

  // Get ignore active config
  const getIgnoreActive = useCallback((): any => {
    return config['ignoreActive'];
  }, [config]);

  // Get activity date format
  const getActivityDateFormat = useCallback((): any => {
    return config['activityDate'];
  }, [config]);

  // Get config keys
  const getConfigKeys = useCallback((): string[] => {
    return Object.keys(config) || [];
  }, [config]);

  // Get enroll form
  const getEnrollForm = useCallback(async (): Promise<any> => {
    await importConfig();
    return config['enroll-member'];
  }, [importConfig, config]);

  // Get child config
  const getChildConfig = useCallback((parentConfig: string, childConfig: string): any => {
    return config[parentConfig] && config[parentConfig][childConfig] || {};
  }, [config]);

  // Get permissions
  const getPermissions = useCallback((parentConfig: string, childConfig: string): any => {
    return config[parentConfig] && config[parentConfig][childConfig] && config[parentConfig][childConfig]['permissions'] || {};
  }, [config]);

  // Get header config
  const getHeaderConfig = useCallback(async (): Promise<any> => {
    await importConfig();
    return config['header'] || {};
  }, [ config]);

  // Initialize on mount - only run once when component mounts
  // Components should call init() or importConfig() explicitly after login if needed
  useEffect(() => {
    // Only initialize if user is logged in and we haven't initialized yet
    const loggedIn = isLoggedIn();
    if (loggedIn && !configInitializedRef.current && !isInitializingRef.current && !hasAttemptedLoadRef.current) {
      init();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty dependency array - only run on mount

  return {
    config,
    org,
    plat,
    snap,
    REST_URL,
    baseUrl,
    configChange,
    setConfigParams,
    resetConfig,
    importConfig,
    init,
    getListViewConfig,
    getListViewRowFilters,
    getAddPointsConfig,
    getBannerTemplate,
    getDiscreetCheck,
    getAdjustTierConfig,
    getMemberSearchConfig,
    getActivityTemplate,
    getCurrencyMap,
    getMemberMergeConfig,
    getConfig,
    getRecordConfig,
    getDecConf,
    getCurrDecConf,
    getZeroDecConf,
    getIgnoreActive,
    getActivityDateFormat,
    getConfigKeys,
    getEnrollForm,
    getChildConfig,
    getPermissions,
    getHeaderConfig
  };
};