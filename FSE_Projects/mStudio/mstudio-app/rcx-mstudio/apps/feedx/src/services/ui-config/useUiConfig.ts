import { useCallback, useState } from 'react';
import { useAuth } from '../auth/useAuth';
import { useSnackbar } from '@/components/Snackbar/SnackbarContext';

export const useUiConfig = () => {
  const { isLoggedIn } = useAuth();
  const alert = useSnackbar();
  // Use React state to persist config data across function calls
  const [config, setConfig] = useState<any>({});

  const importConfig = useCallback(async () => {
    try {
      // If we already have the config data, return it without re-importing
      if (Object.keys(config).length > 0) {
        return config;
      }

      // Import the config data
      const data = await import('@/config/config.json');
      const configData = data.default || data; // Handle both ESM and CommonJS modules

      // Update the state with the imported config
      setConfig(configData);
      return configData;
    } catch (error) {
      console.error('Error importing config:', error);
      if (isLoggedIn()) {
        alert.errorAlert('Unable to load config');
      }
      return {};
    }
  }, [isLoggedIn, alert, config]);

  const getListViewConfig = useCallback(
    async (path: string) => {
      try {
        const configData = await importConfig();

        if (!configData || !configData[path]) {
          return { data: [], title: path };
        }

        const pathConfig = configData[path];
        const result =
          pathConfig && pathConfig.listView
            ? pathConfig.listView
            : { data: [] };
        result.title = pathConfig.Title || path;

        return result;
      } catch (error) {
        return { data: [], title: path };
      }
    },
    [importConfig]
  );

  const getGridViewConfig = useCallback(
    async (path: string) => {
      try {
        const configData = await importConfig();
        if (!configData || !configData[path]) {
          return { data: [] };
        }

        const pathConfig = configData[path];
        return pathConfig && pathConfig.gridView
          ? pathConfig.gridView
          : { data: [] };
      } catch (error) {
        console.error(`Error getting gridView config for ${path}:`, error);
        return { data: [] };
      }
    },
    [importConfig]
  );

  const getFormViewConfig = useCallback(
    async (path: string) => {
      try {
        const configData = await importConfig();
        if (!configData || !configData[path]) {
          return { data: {} };
        }

        const pathConfig = configData[path];
        return pathConfig && pathConfig.formView
          ? pathConfig.formView
          : { data: {} };
      } catch (error) {
        console.error(`Error getting formView config for ${path}:`, error);
        return { data: {} };
      }
    },
    [importConfig]
  );

  const getDialogConfig = useCallback(
    async (path: string) => {
      try {
        const configData = await importConfig();
        if (!configData || !configData[path]) {
          return { data: [] };
        }

        const pathConfig = configData[path];
        return pathConfig && pathConfig.dialogView
          ? pathConfig.dialogView
          : { data: [] };
      } catch (error) {
        console.error(`Error getting dialogView config for ${path}:`, error);
        return { data: [] };
      }
    },
    [importConfig]
  );

  const getStatusCardCfg = useCallback(
    async (path: string) => {
      try {
        const configData = await importConfig();
        if (!configData || !configData[path]) {
          return { data: [] };
        }

        const pathConfig = configData[path];
        return pathConfig && pathConfig.statusCards
          ? pathConfig.statusCards
          : { data: [] };
      } catch (error) {
        console.error(`Error getting statusCards config for ${path}:`, error);
        return { data: [] };
      }
    },
    [importConfig]
  );

  const importCommonProperties = useCallback(
    async (property?: string) => {
      try {
        const configData = await importConfig();
        if (!configData || !configData['commonProperties']) {
          return property ? {} : {};
        }

        if (property && configData['commonProperties'][property]) {
          return configData['commonProperties'][property];
        }
        return configData['commonProperties'] || {};
      } catch (error) {
        console.error(`Error importing common properties:`, error);
        return {};
      }
    },
    [importConfig]
  );

  const importRCXIgnoreFields = useCallback(async () => {
    try {
      const configData = await importConfig();
      return configData['rcxIgnoreFields'] || {};
    } catch (error) {
      console.error(`Error importing RCX ignore fields:`, error);
      return {};
    }
  }, [importConfig]);

  const getRoutePermission = useCallback(async () => {
    try {
      const configData = await importConfig();
      return configData['routePermission'] || {};
    } catch (error) {
      console.error(`Error getting route permissions:`, error);
      return {};
    }
  }, [importConfig]);

  return {
    importConfig,
    getListViewConfig,
    getGridViewConfig,
    getFormViewConfig,
    getDialogConfig,
    getStatusCardCfg,
    importCommonProperties,
    importRCXIgnoreFields,
    getRoutePermission,
  };
};
