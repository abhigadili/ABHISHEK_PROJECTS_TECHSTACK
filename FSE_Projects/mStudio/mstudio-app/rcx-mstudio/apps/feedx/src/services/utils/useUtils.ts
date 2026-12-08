import { useState, useEffect, useCallback, useRef } from 'react';
import { useAppNavigate } from '@/hooks/useAppNavigate';
import { Connection } from '@/models/connection';
import { useAuth } from '../auth/useAuth';
import { useIntegrations } from '../integrations/useIntegrations';
import { useConnections } from '../connections/useConnections';
import { useMatDialog } from '@/components/common/MatDialog/MatDialogService';
import { useSelector, useDispatch } from 'react-redux';
import { setPermissions } from '@/redux/slices/commonServiceSlice';
import { calculateDuration as calculateDurationUtil, calculateDurationInSeconds as calculateDurationInSecondsUtil } from '@rcx-mstudio/shared-utils';
import { usePermissions } from '@rcx-mstudio/shared-permissions';

export const useUtils = () => {
  const [dashBoardFilter, setDashBoardFilter] = useState(
    localStorage.getItem('daysDuration') || 'day'
  );
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const ignoreFilterKeys = ['searchValue', 'startDate', 'endDate'];
  const dispatch = useDispatch();

  const auth = useAuth();
  const integrationsService = useIntegrations();
  const dialog = useMatDialog();
  const connectionsService = useConnections();
  const navigate = useAppNavigate();
  const userPermissions = useSelector(
    (state: any) => {
      // Access permissions from the correct path in state
      return state.commonService?.permissions || {};
    }
  );

  // Use shared-permissions hook for permission checking
  const {
    checkPerms: checkPermsShared,
    isAllowed: isAllowedShared,
    updatePermissions,
  } = usePermissions({
    permissions: userPermissions,
    fetchPermissions: async () => {
      const perms = await auth.fetchUserPermissions();
      dispatch(setPermissions({ permissions: perms }));
      return perms;
    },
    enableCache: true,
    cacheTTL: 5 * 60 * 1000, // 5 minutes
    defaultPermission: true, // Default to true to avoid locking users out
  });

  const setSidebarState = useCallback((isOpen: boolean): void => {
    setSidebarOpen(isOpen);
  }, []);

  const getSidebarState = useCallback((): boolean => {
    return isSidebarOpen;
  }, [isSidebarOpen]);

  // Wrapper for checkPerms to maintain backwards compatibility
  const checkPerms = useCallback(
    (permsObj: any, permissions?: any) => {
      // If custom permissions provided, use them directly
      if (permissions) {
        return checkPermsShared(permsObj, permissions);
      }
      // Otherwise use the hook's internal permissions
      return checkPermsShared(permsObj);
    },
    [checkPermsShared]
  );

  // Wrapper for isAllowed to maintain backwards compatibility
  const isAllowed = useCallback(
    async (permObj: any): Promise<boolean> => {
      return isAllowedShared(permObj);
    },
    [isAllowedShared]
  );

  const checkEdit = useCallback(
    async (path: string, id: string) => {
      if (!id) {
        return false;
      }

      let query, populate;
      const validStatuses = ['Paused', 'Publish Pending', 'Published'];

      if (path === 'connections') {
        query = JSON.stringify({
          $or: [
            {
              'inputProperties.connection': id,
            },
            {
              'responseProperties.connection': id,
            },
          ],
          status: { $in: validStatuses },
        });
      } else if (path === 'templates') {
        query = JSON.stringify({
          template: id,
          status: { $in: validStatuses },
        });
        populate = JSON.stringify({ path: 'template', select: 'name' });
      } else {
        query = JSON.stringify({ _id: id, status: { $in: validStatuses } });
      }

      try {
        const integrations: any = await integrationsService.getIntegrations({
          query,
          populate,
        });

        if (integrations.length) {
          const query = JSON.stringify({ _id: id });
          let item: any;

          if (path === 'connections') {
            item = await connectionsService.getConnections({ type: 's3', params: { query } });
            if (!item.length) {
              item = await connectionsService.getConnections({ type: 'sftp', params: { query } });
            }
          } else {
            item = integrations;
          }

          dialog.open({
            data: {
              schema: 'Warning',
              content:
                path === 'integrations'
                  ? `Unable to edit a ${item[0].status} integration.`
                  : `Unable to edit ${path.slice(0, -1)} <strong>${
                      path === 'connections'
                        ? item[0].name
                        : item[0].template.name
                    }</strong>, as it is used in one or more integrations.`,
              confirmButton: 'Close',
              disableCancelButton: true,
            },
          });

          return navigate(`/${path}/detail/${id}`);
        } else {
          return true;
        }
      } catch (error) {
        console.error('Error checking edit permissions:', error);
        return false;
      }
    },
    [integrationsService, connectionsService, dialog, navigate]
  );

  const getUserName = useCallback((isOkta: string) => {
    let orgName: string;
    let loggedAs: string;

    if (isOkta === 'true') {
      orgName = sessionStorage.getItem('org') || '';
      loggedAs = sessionStorage.getItem('RCX_username') || '';
    } else {
      const user = sessionStorage.getItem('user')
        ? sessionStorage.getItem('user')?.split('/')
        : [];
      orgName = user?.[0] || '';
      loggedAs = user?.[1] || '';
    }

    const profileImgText =
      orgName[0]?.toUpperCase() + loggedAs[0]?.toUpperCase();

    return { orgName, loggedAs, profileImgText };
  }, []);

  const calculateDurationInSeconds = useCallback(
    (startTime: string, endTime: string): number => {
      return calculateDurationInSecondsUtil(startTime, endTime);
    },
    []
  );

  const calculateDuration = useCallback(
    (startTime: string, endTime: string) => {
      return calculateDurationUtil(startTime, endTime);
    },
    []
  );

  const parseError = useCallback((error: any, fieldMappings: any) => {
    const errors = [];
    const errorMessagesMap = {
      unique: 'This %s is already taken, please try with another one.',
      required: '%s is required',
      regexp: '%s is invalid.',
      maxlength: '%s length should not exceed %s characters',
    };

    if (error.errors?.length) {
      for (const eachError of error.errors) {
        let errorMessage;

        if (fieldMappings[eachError.path] === 'IGNORE') {
          continue;
        }
        if (
          errorMessagesMap[eachError.kind as keyof typeof errorMessagesMap] &&
          fieldMappings[eachError.path]
        ) {
          errorMessage = errorMessagesMap[
            eachError.kind as keyof typeof errorMessagesMap
          ].replace('%s', fieldMappings[eachError.path]);
          if (eachError.kind === 'maxlength') {
            let message = eachError.message.split(' ');

            message = message[message.length - 1];
            const maxLength = message.substring(1, message.length - 2);

            errorMessage = errorMessage.replace('%s', maxLength);
          }
        }
        errors.push(errorMessage || eachError.message);
      }
    }

    return errors;
  }, []);

  const setFilters = useCallback((value: string) => {
    localStorage.setItem('daysDuration', value);
    setDashBoardFilter(localStorage.getItem('daysDuration') || 'day');
  }, []);

  const getFilters = useCallback(() => {
    let duration = localStorage.getItem('daysDuration');
    if (!duration) {
      duration = 'day';
      localStorage.setItem('daysDuration', duration);
    }
    setDashBoardFilter(duration);
    return duration;
  }, []);

  const addFiletrs = useCallback((input: any, field?: string, cfg?: any) => {
    let value: any;
    if (input?.length > 0) {
      if (typeof input === 'object') {
        value = input.map((el: any) => {
          return el.name;
        });
        cfg.filters[field!] = value;
      } else {
        value = input;
        if (!field) {
          cfg.filters['searchValue'] = value;
        } else {
          cfg.filters[field] = value;
          if (cfg.filters[field] === 'all') delete cfg.filters[field];
        }
      }
    } else {
      if (field) {
        delete cfg.filters[field];
      } else {
        delete cfg.filters['searchValue'];
      }
    }
  }, []);

  const setPageFilters = useCallback((page: string, data: any) => {
    Object.keys(data).forEach(key => {
      if (!data[key] || data[key].length === 0) {
        delete data[key];
      }
    });
    localStorage.setItem(`__${page}_filters`, JSON.stringify(data));
  }, []);

  const getPageFilters = useCallback((page: string) => {
    return JSON.parse(localStorage.getItem(`__${page}_filters`) || '{}');
  }, []);

  const resetPageFilters = useCallback((page: string) => {
    localStorage.removeItem(`__${page}_filters`);
  }, []);

  const filterData = useCallback(
    (data: any[], cfg: any) => {
      if (!data || !data.length || !cfg?.filters) {
        return data;
      }

      for (const key in cfg.filters) {
        if (ignoreFilterKeys.includes(key)) {
          continue;
        }
        let filter = cfg.filters[key];
        if (!Array.isArray(filter)) {
          filter = [filter];
        }
        const getValueByPath = (obj: any, path: string) => {
          return path.split('.').reduce((acc, part) => {
            return acc && acc[part] !== undefined ? acc[part] : undefined;
          }, obj);
        };

        data = data.filter(row => {
          const cleanKey = key.replace(/\?\./g, '.'); // 'partner?.name' → 'partner.name'
          const value = getValueByPath(row, cleanKey);
          if (value === undefined || value === null) return false;
          if (!value && key === 'tested') row[key] = 'Invalid';
          if (value && key === 'tested') row[key] = 'Valid';
          if (
            value !== 'undefined' &&
            value !== undefined &&
            value !== null &&
            (filter.includes(value) ||
              (key === 'tested' && filter.includes(row[key])))
          )
            return row;
        });
      }

      const cfgStartDate = cfg?.startDate || cfg?.filters?.startDate;
      const cfgEndDate = cfg?.endDate || cfg?.filters?.endDate;
      if (cfgStartDate && cfgEndDate) {
        const dateRangeFilter = data.filter(row => {
          const startTime = new Date(row.startTime).getTime();
          const endTime = row.endTime ? new Date(row.endTime).getTime() : null;
          const startDate = new Date(cfgStartDate).getTime();
          const endDate = new Date(cfgEndDate).getTime();

          if (
            (endTime &&
              endTime <= endDate &&
              startTime >= startDate &&
              startTime < endDate) ||
            (!endTime && startTime >= startDate && startTime < endDate)
          )
            return row;
          return false;
        });

        data = dateRangeFilter;
      }

      const searchFilter = (
        '' + (cfg.filters['searchValue'] || '')
      ).toLowerCase();
      const titleList = ['Templates', 'Connections', 'Integration'];

      if (searchFilter === 'undefined') return data;

      if (cfg.title === 'Partner') {
        data = data.filter(el => {
          if (el.name && el.name.toLowerCase().includes(searchFilter))
            return el;
          return false;
        });
      } else if (titleList.includes(cfg.title)) {
        data = data.filter(el => {
          if (
            (el.name && el.name.toLowerCase().includes(searchFilter)) ||
            (el.description &&
              el.description.toLowerCase().includes(searchFilter))
          )
            return el;
          return false;
        });
      } else if (cfg.title === 'Run History') {
        data = data.filter(el => {
          if (
            (el.integrationId?.name &&
              el.integrationId?.name.toLowerCase().includes(searchFilter)) ||
            (el.runId && el.runId.toLowerCase().includes(searchFilter))
          )
            return el;
          return false;
        });
      }

      return data;
    },
    [ignoreFilterKeys]
  );
  
  const filterListData = useCallback(
    (_self: any, setData: any) => {
      const filters = getPageFilters(_self.pageName);
      if (!Object.keys(filters).length) {
        setData(_self.data);
      } else {
        Object.keys(filters).forEach(key => {
          if (ignoreFilterKeys.includes(key) || key === 'status') {
            _self[key] = filters[key];
          }
          _self.config.filters[key] = filters[key];
          if (key === 'searchValue') {
            _self.searchValue = filters[key];
          }
        });
        _self.data = filterData(_self.dataCollection, _self.config);
        setData(_self.data);
      }
      return _self.data;
    },
    [getPageFilters, ignoreFilterKeys, filterData]
  );

  const resetFilters = useCallback(
    (_self: any, page: string) => {
      _self.searchValue = '';
      _self.inputFieldValue = [];
      _self.config.filters = {};
      _self.data = _self.dataCollection;
      resetPageFilters(page);
    },
    [resetPageFilters]
  );

  const onChange = useCallback(
    (_self: any, options: any, updateData = true, setData?: any) => {
      if (!options || typeof options !== 'object') {
        return;
      }
      const { input, fieldName } = options;
      if (!options?.fieldName) {
        _self.searchValue = input;
        _self.config.filters['searchValue'] = input;
      }

      addFiletrs(input, fieldName, _self.config);
      if (updateData) {
        const filteredData = filterData(
          JSON.parse(JSON.stringify(_self.dataCollection)),
          _self.config
        );
        if (setData) {
          setData(filteredData);
        }
      }
      const filters = getPageFilters(_self.pageName);

      if (fieldName && Array.isArray(input)) {
        filters[fieldName] = input?.map((v: any) => v.name) || [];
      } else {
        if (fieldName && fieldName !== 'searchValue') {
          filters[fieldName] = input;
          if (input === 'all') {
            delete filters[fieldName];
          }
        }
      }
      if (!fieldName || fieldName === 'searchValue') {
        filters['searchValue'] = _self.searchValue;
      }
      setPageFilters(_self.pageName, filters);
    },
    [addFiletrs, getPageFilters, setPageFilters, filterData]
  );

  const removeEmptyFields = useCallback((formValues: any) => {
    delete formValues.partnerFormControl;

    Object.keys(formValues).forEach(key => {
      if (formValues[key] === undefined) {
        delete formValues[key];
      }
    });

    return formValues;
  }, []);

  const prepareConnectionsForTest = useCallback((connections: Connection[]) => {
    return connections.map((con: Connection) => {
      const {
        name,
        url,
        userName,
        password,
        accessKeyId,
        secretAccessKey,
        region,
        _id,
        connectionType,
      } = con;

      return {
        name,
        url,
        userName,
        password,
        accessKeyId,
        secretAccessKey,
        region,
        _id,
        connectionType,
      };
    });
  }, []);

  const filterTemplateData = useCallback((templateData: any) => {
    const layouts = ['inputFileLayout', 'responseFileLayout'];

    const processFileProperties = (item: any) => {
      layouts.forEach(layout => {
        const fileProperties = item?.[layout]?.fileProperties;

        if (fileProperties) {
          if (!fileProperties.header) delete item[layout].headerFieldDefs;
          if (!fileProperties.footer) delete item[layout].footerFieldDefs;
          if (layout === 'responseFileLayout' && !fileProperties.body)
            delete item[layout].bodyFieldDefs;
        }
      });
    };

    if (templateData.isExport) {
      templateData?.data?.forEach(processFileProperties);
      return templateData?.data;
    } else {
      processFileProperties(templateData);
      return templateData;
    }
  }, []);

  const duplicateNameValidator = useCallback(
    (originalName: string, allDependencies: any[]) => {
      return (name: string): { isValid: boolean; error?: string } => {
        const trimmedName = name?.trim();
        if (!trimmedName || trimmedName === originalName) {
          return { isValid: true };
        }

        const isDuplicate = allDependencies?.some(
          dependency =>
            dependency?.name?.toLowerCase() === trimmedName.toLowerCase()
        );

        return isDuplicate
          ? { isValid: false, error: 'This name already exists' }
          : { isValid: true };
      };
    },
    []
  );

  return {
    dashBrdFilter: dashBoardFilter,
    userPermissions,
    ignoreFilterKeys,
    setSidebarState,
    getSidebarState,
    checkEdit,
    getUserName,
    isAllowed,
    checkPerms,
    calculateDurationInSeconds,
    calculateDuration,
    parseError,
    setFilters,
    getFilters,
    addFiletrs,
    setPageFilters,
    getPageFilters,
    resetPageFilters,
    filterListData,
    resetFilters,
    onChange,
    filterData,
    removeEmptyFields,
    prepareConnectionsForTest,
    filterTemplateData,
    duplicateNameValidator,
  };
};
