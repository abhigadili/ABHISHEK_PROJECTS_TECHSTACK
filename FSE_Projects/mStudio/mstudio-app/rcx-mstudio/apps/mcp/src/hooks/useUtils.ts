import { useCallback, useRef } from 'react';
import { createServiceHook } from '@rcx-mstudio/shared-services';
import { AxiosResponse } from 'axios';
import axiosInstance from '../services/http/axiosInstance';
import { useMember } from '../hooks/useMember';
import { useAuth } from '../hooks/useAuth';
import { useAlert } from '../hooks/useAlert';
import { useMemberAccount } from '../hooks/useMemberAccount';
import { useDynamicPipe } from '../hooks/useDynamicPipe';
import { useUiConfig } from '../hooks/useUiConfig';
import moment from 'moment';
import * as momenttz from 'moment-timezone';

const utilsMethods = {
  checkDiscreet: async (axios: any, { params, query }: any) => {
    const url = 'api/checkdiscreet' + (query ? '?' + query : '');
    const response: AxiosResponse<any> = await axios.post(url, params);
    return response.data;
  },
};

const useUtilsService = createServiceHook(
  { basePath: 'api/', axiosInstance },
  utilsMethods
);

export const useUtils = () => {
  const { checkDiscreet: checkDiscreetService } = useUtilsService();

  const { getProfile, memberActivity, getEnums } = useMember();
  const { getUser, getServerInfo } = useAuth();
  const { infoAlert, errorAlert } = useAlert();
  const { fetchLoyaltyInfo, getActiveMemberInfo } = useMemberAccount();
  const pipeService = useDynamicPipe();
  const { getCurrDecConf } = useUiConfig();

  // Centralized tier name mapping cache
  const tierNameMappingRef = useRef<any>({});

  // Fetch profile
  const fetchProfile = useCallback(async (params: any): Promise<any> => {
    try {
      let members: any[] = [];
      let result: any = {};
      const response = await getProfile(params);
      if (Array.isArray(response)) {
        members = response;
      } else {
        const { results = [], ...nextFetchOpts } = response || {};
        members = results;
        let fetchOpts = nextFetchOpts;
        fetchOpts.page += 1;
        const sinfo = getServerInfo();
        if (sinfo && sinfo.CP_APP !== 'RCX') {
          result.rcxCount = fetchOpts.rcxCount;
          result.resultCount = fetchOpts.resultCount;
          if (fetchOpts.resultCount === 0) {
            infoAlert('Unable to find members, with given criteria');
          } else if (fetchOpts.resultMessage) {
            infoAlert(fetchOpts.resultMessage.value ||
              'Your search returned too many results - please refine your search terms');
          } else if (fetchOpts.rcxCount === 0) {
            infoAlert('Unable to find RCX members');
          }
        }
      }
      result.members = members;
      return result;
    } catch (err: any) {
      let errorMessage = err.errorMessage || 'Unable to fetch member info';
      errorAlert(errorMessage);
      return { members: [] };
    }
  }, [getProfile, getServerInfo, infoAlert, errorAlert]);

  /**
   * Safe expression evaluator for purse calculations
   * @param expression - The calculation expression (e.g., "new - prev", "newAvail - prevAvail")
   * @param purse - Available variables (new, prev, newAvail, prevAvail, etc.)
   * @returns number - The calculated result
   */
  const evaluateExpression = useCallback((expression: string, purse: any): number => {
    if (!expression) return 0;

    // Create a safe evaluation context with only allowed variables and operations
    const context = {
      new: purse.new || 0,
      prev: purse.prev || 0,
      newAvail: purse.newAvail || 0,
      prevAvail: purse.prevAvail || 0,
      newPending: purse.newPending || 0,
      prevPending: purse.prevPending || 0,
      DD: purse.DD || { new: 0, prev: 0 }
    };

    try {
      // Replace variable names in the expression and evaluate safely
      let safeExpression = expression
        .replace(/\bnew\b/g, context.new.toString())
        .replace(/\bprev\b/g, context.prev.toString())
        .replace(/\bnewAvail\b/g, context.newAvail.toString())
        .replace(/\bprevAvail\b/g, context.prevAvail.toString())
        .replace(/\bnewPending\b/g, context.newPending.toString())
        .replace(/\bprevPending\b/g, context.prevPending.toString())
        .replace(/\bDD\.new\b/g, context.DD.new.toString())
        .replace(/\bDD\.prev\b/g, context.DD.prev.toString());

      // Only allow numbers, operators, and parentheses for safety
      if (!/^[\d+\-*/().\s]+$/.test(safeExpression)) {
        console.warn('Invalid expression detected:', expression);
        return 0;
      }

      return Function(`"use strict"; return (${safeExpression})`)();
    } catch (error) {
      console.error('Error evaluating expression:', expression, error);
      return 0;
    }
  }, []);

  /**
   * Get multiplication count for decimal places
   */
  const getMultiplicationCount = useCallback((base: number, target: number): number => {
    let count = 0;
    let result = 1;

    while (result < target) {
      result *= base;
      count++;
    }

    return count;
  }, []);

  // Points calculation
  const pointsCalculation = useCallback((m: any, config?: any, currentPurseFilter?: any, memberPurses?: any) => {
    if (m.result && m.result.data && m.result.data.purses && m.result.data.purses.length) {
      let pursesObj: any = {};
      if (config && config.calculatePursesBalances) {
        // Combine quickPurseFilterNames, recordPurseDisplayNames, and memberPurses (array of strings)
        let allPurseNames = [...new Set([
          ...(config.quickPurseFilterNames || []),
          ...(config.recordPurseDisplayNames || []),
          ...(memberPurses || [])
        ])];
        allPurseNames.forEach((name: any) => {
          pursesObj[name.name || name] = {
            prev: 0,
            new: 0
          };
        });
      }
      let RP = {
        prev: 0,
        new: 0,
        prevAvail: 0,
        newAvail: 0
      };
      let TC = {
        prev: 0,
        new: 0
      };
      let DD = {
        prev: 0,
        new: 0
      };
      m.result.data.purses.forEach((purse: any) => {
        if (!purse) {
          purse = {};
        }
        purse.prev = purse.prev || 0;
        purse.new = purse.new || 0;
        if (purse.name === 'Rewards Points') {
          purse.prevAvail = purse.prevAvail || 0;
          purse.newAvail = purse.newAvail || 0;
          RP = purse;
        } else if (purse.name === 'Tier Credits') {
          TC = purse;
        } else if (purse.name === 'Deferred Debits') {
          DD = purse;
        }
      });
      let creditsObj: any = {
        availablePointsBefore: RP.prevAvail,
        availablePoints: (RP.newAvail - RP.prevAvail).toFixed(4),
        tierCreditsBefore: TC.prev,
        tierCredits: (TC.new - TC.prev).toFixed(4),
        pendingPointsBefore: (RP.prev - RP.prevAvail - DD.prev).toFixed(4),
        pendingPoints: (RP.new - RP.prev) - (RP.newAvail - RP.prevAvail) - (DD.new - DD.prev)
      };
      if (config && config.calculatePursesBalances) {
        Object.keys(pursesObj).forEach((purseName: string) => {
          let purse = config.quickPurseFilterNames?.find((p: any) => p.name === purseName) || {};
          let resultPurse = m.result.data.purses.find((x: any) => (x.name === purse.originalPurseName || x.name === purseName)) || {};
          let multiplier = resultPurse.multiplier || 1;

          // Find the purse filter config to get calculation expression
          let purseFilterConfig = config.quickPurseFilterNames?.find((p: any) => (p.name || p) === purseName);

          creditsObj[`${purseName}Before`] = ((resultPurse.prev || 0) / multiplier).toFixed(getMultiplicationCount(10, multiplier));
          creditsObj[`${purseName}After`] = ((resultPurse.new || 0) / multiplier).toFixed(getMultiplicationCount(10, multiplier));

          // Use dynamic calculation expression if available, otherwise use default
          let calculationResult = 0;
          if (purseFilterConfig?.calculationExpression) {
            calculationResult = evaluateExpression(purseFilterConfig.calculationExpression, resultPurse);
          } else {
            // Default calculation
            calculationResult = (resultPurse.new || 0) - (resultPurse.prev || 0);
          }

          creditsObj[purseName] = (calculationResult / multiplier)
            .toFixed(getMultiplicationCount(10, multiplier));

          let currencyCode = purse?.currencyCode || 'Points';
          if (currencyCode && currencyCode !== 'Points') {
            creditsObj[`${purseName}Before`] = pipeService.currency(creditsObj[`${purseName}Before`], {subType: 'currencyCode'}, {currencyCode}, getCurrDecConf());
            creditsObj[`${purseName}After`] = pipeService.currency(creditsObj[`${purseName}After`], {subType: 'currencyCode'}, {currencyCode}, getCurrDecConf());
            creditsObj[purseName] = pipeService.currency(creditsObj[purseName], {subType: 'currencyCode'}, {currencyCode}, getCurrDecConf());
          }
        });
      }
      if (config && config.showQuickPurseFilters && currentPurseFilter) {
        if (currentPurseFilter.name === 'Available Points') {
          m.result.data.totalPointsBefore = creditsObj.availablePointsBefore;
          m.result.data.points = creditsObj.availablePoints;
        } else if (currentPurseFilter.name === 'Tier Credits') {
          m.result.data.totalPointsBefore = creditsObj.tierCreditsBefore;
          m.result.data.points = creditsObj.tierCredits;
        } else if (currentPurseFilter.name === 'Pending Points') {
          m.result.data.totalPointsBefore = creditsObj.pendingPointsBefore;
          m.result.data.points = creditsObj.pendingPoints;
        }
        if (config && config.calculatePursesBalances) {
          let currFilterName = currentPurseFilter.name;
          if (config.quickPurseFilterNames?.map((x: any) => x.name || x).includes(currFilterName)) {
            m.result.data.totalPointsBefore = creditsObj[`${currFilterName}Before`];
            m.result.data.totalPointsAfter = creditsObj[`${currFilterName}After`];
            m.result.data.points = creditsObj[currFilterName];
          }
        }
      }
      Object.assign(m, creditsObj);
    }
    return m;
  }, [evaluateExpression, getMultiplicationCount, pipeService, getCurrDecConf]);

  // Get tier levels
  const getTierLevels = useCallback((records: any[], opts: any, excludedLevels: string[] = []) => {
    let { currentLevel = '', currentPolicy = '' } = opts || {};
    let result: any[] = [];
    records.forEach((tierPolicy: any) => {
      if (currentPolicy && currentPolicy !== tierPolicy.name) {
        return;
      }
      let program = tierPolicy.program;
      if (!currentLevel && opts.member) {
        currentLevel = ((opts.member.tiers.find((x: any) => x.name === tierPolicy.name) || {}).level || {}).name || '';
      }
      let filteredLevels = tierPolicy.levels.filter((level: any) => (level.name !== currentLevel && !excludedLevels.includes(level.name)));
      result = result.concat(filteredLevels.map((level: any) => ({ level, program })));
      result = result.sort((a, b) => {
        return (a.level.number > b.level.number) ? 1 : ((b.level.number > a.level.number) ? -1 : 0);
      });
    });
    return result;
  }, []);

  // Check if function
  const isFunction = useCallback((f: any): boolean => {
    if (typeof f === 'function') return true;
    if (f instanceof Function) return true;
    return false;
  }, []);

  // Check discreet
  const checkDiscreet = useCallback(async (params: any, query?: any): Promise<any> => {
    return await checkDiscreetService({ params, query });
  }, [checkDiscreetService]);

  // Get overlay permissions
  const getOverlayPermissions = useCallback(async (memberId: any): Promise<any> => {
    const sinfo = getServerInfo();
    if (sinfo && sinfo.SPECIAL_FLAGS && sinfo.SPECIAL_FLAGS.indexOf('memberAlertsPermOverlays') !== -1) {
      return await setupPermOverlay(memberId);
    }
    return {};
  }, [getServerInfo]);

  // Setup permission overlay
  const setupPermOverlay = useCallback(async (memberId: string): Promise<any> => {
    await fetchLoyaltyInfo(memberId);
    let lid = getActiveMemberInfo();
    lid = lid.loyaltyID || lid.altID;
    const currentDate = moment(new Date()).format('YYYY-MM-DDTHH:mm:ss.SSS');
    const activity: any = {
      type: 'MCP Perms',
      srcChannelType: 'MCP',
      srcChannelID: 'Corporate',
      currencyCode: 'USD',
      date: currentDate,
      value: 0,
      memberID: memberId,
      externalTxnId: 'mcpPerms-' + getUser('_id') + '-' + currentDate,
      loyaltyID: lid
    };
    try {
      let activityRes = await memberActivity(activity, 'persist=false');
      const memberPrefPerms = activityRes.data && activityRes.data.permOverlay || {};
      return memberPrefPerms;
    } catch (error: any) {
      const errorMessage = error.errorMessage || 'Unable to process Activity';
      errorAlert(errorMessage);
      return {};
    }
  }, [fetchLoyaltyInfo, getActiveMemberInfo, getUser, memberActivity, errorAlert]);

  // Get time zone offset
  const getTimeZoneOffset = useCallback((timeZone: string, date?: Date): number => {
    var offset = 0;
    let currentDate = date ? new Date(date) : new Date();
    if (!timeZone || timeZone === 'UTC') {
      offset = 0;
    } else {
      offset = momenttz.tz.zone(timeZone)?.utcOffset(currentDate.getTime()) || 0;
    }
    return offset;
  }, []);

  const compareTwoObjects = (value1: any, value2: any): boolean => {
    if (value1 === value2) return true;
    if (value1 == null || value2 == null) return value1 === value2;
    if (value1 instanceof Date && value2 instanceof Date) {
      return value1.getTime() === value2.getTime();
    }

    if (Array.isArray(value1) && Array.isArray(value2)) {
      if (value1.length !== value2.length) {
        return false;
      }
      return value1.every((item, index) => compareTwoObjects(item, value2[index]));
    }

    if (typeof value1 === "object" && typeof value2 === "object") {
      const keys1 = Object.keys(value1);
      const keys2 = Object.keys(value2);

      if (keys1.length !== keys2.length) {
        return false;
      }

      return keys1.every(key => compareTwoObjects(value1[key], value2[key]));
    }
    return value1 === value2;
  };

  /**
   * Centralized method to fetch TierName enums and create mapping
   * @param translateTierNames - Whether tier name translation is enabled
   * @returns Promise<any> - The tier name mapping object
   */
  const fetchTierNameEnums = useCallback(async (translateTierNames: boolean): Promise<any> => {
    // Only fetch and create mapping if translateTierNames is enabled
    if (!translateTierNames) {
      return {};
    }

    // Return cached mapping if already exists
    if (Object.keys(tierNameMappingRef.current).length > 0) {
      return tierNameMappingRef.current;
    }

    try {
      // Fetch TierName enums
      const query = { type: 'TierName', lang: 'en' };
      const tierNameEnums = await getEnums({query: JSON.stringify(query)});
      
      // Create mapping for tier name as key and display name as value
      tierNameMappingRef.current = {};
      
      if (tierNameEnums?.length) {
        tierNameEnums.forEach((enumItem: any) => {
          if (enumItem.value) {
            // Use label if translation is enabled and label exists, otherwise use value
            const displayName = enumItem.label || enumItem.value;
            
            // Create mapping: tier name -> display name
            tierNameMappingRef.current[enumItem.value.trim()] = displayName;
          }
        });
      }
      
      return tierNameMappingRef.current;
    } catch (error) {
      console.error('Error fetching tier name enums:', error);
      errorAlert('Unable to fetch tier name enums');
      return {};
    }
  }, [getEnums, errorAlert]);

  /**
   * Centralized helper method to get display name for a tier name with fallback patterns
   * @param tierName - The tier name to get display name for
   * @returns string | null - The display name or null if not found
   */
  const getTierDisplayName = useCallback((tierName: string): string | null => {
    if (!tierName || !tierNameMappingRef.current) {
      return null;
    }

    let displayName = tierNameMappingRef.current[tierName];
    return displayName || null;
  }, []);

  /**
   * Helper method to get field label by field name from record config
   * @param recordConfig - Record configuration data array
   * @param fieldName - Field name to look up
   * @returns string | null - Field label or null if not found
   */
  const getFieldLabelByName = useCallback((recordConfig: any[], fieldName: string): string | null => {
    return recordConfig.find((x: any) => x.field === fieldName)?.label || null;
  }, []);

  /**
   * Helper method to safely get nested value from object using path
   * @param obj - Source object
   * @param path - Array of keys representing the path
   * @returns any - Nested value or undefined
   */
  const getNestedValue = useCallback((obj: any, path: string[]): any => {
    return path.reduce((current: any, key: string) => current?.[key], obj);
  }, []);

  /**
   * Helper method to check if value is a non-empty object
   * @param value - Value to check
   * @returns boolean - True if value is object with properties
   */
  const isNonEmptyObject = useCallback((value: any): boolean => {
    return value && typeof value === 'object' && Object.keys(value).length > 0;
  }, []);

  /**
   * Generic method to check if dependent data should be shown
   * @param cfg - Button configuration with dependentField, dependentValues, dataSourceField
   * @param data - Record data array from processRecordDetails
   * @param recordConfig - Record configuration data array
   * @returns boolean - Whether the button should be displayed
   */
  const canShowDependentData = useCallback((cfg: any, data: any[], recordConfig: any[]): boolean => {
    if (!cfg?.dependentField || !cfg?.dependentValues || !cfg?.dataSourceField) {
      return false;
    }

    const dependentFieldLabel = getFieldLabelByName(recordConfig, cfg.dependentField);
    if (!dependentFieldLabel) {
      return false;
    }

    const dependentFieldData = data.find((x: any) => x.name === dependentFieldLabel);
    if (!dependentFieldData || !cfg.dependentValues.includes(dependentFieldData.value)) {
      return false;
    }

    const fieldPath = cfg.dataSourceField.split('.');
    const firstFieldLabel = getFieldLabelByName(recordConfig, fieldPath[0]);
    if (!firstFieldLabel) {
      return false;
    }

    const fieldData = data.find((x: any) => x.name === firstFieldLabel);
    if (!fieldData?.value) {
      return false;
    }

    const nestedValue = getNestedValue(fieldData.value, fieldPath.slice(1));
    return isNonEmptyObject(nestedValue);
  }, [getFieldLabelByName, getNestedValue, isNonEmptyObject]);

  /**
   * Generic method to get dependent data from source records
   * @param element - Element ID or object with _id
   * @param config - Configuration with dataSourceField
   * @param sourceData - Array of source data records
   * @returns Promise<any[]> - Array with wrapped data structure
   */
  const getDependentData = useCallback(async (element: any, config: any, sourceData: any[]): Promise<any[]> => {
    const selected = sourceData.find((record: any) => {
      return record._id === (typeof element === 'string' ? element : element._id)
    });
    if (!selected || !config || !config.dataSourceField) {
      return [];
    }

    const fieldPath = config.dataSourceField.split('.');
    const fieldValue = getNestedValue(selected, fieldPath);

    if (!fieldValue) {
      return [];
    }

    const result: any = {};
    let current = selected;
    let resultCurrent = result;

    for (let i = 0; i < fieldPath.length - 1; i++) {
      resultCurrent[fieldPath[i]] = current[fieldPath[i]];
      resultCurrent = resultCurrent[fieldPath[i]];
      current = current[fieldPath[i]];
    }

    return [result];
  }, [getNestedValue]);

  return {
    fetchProfile,
    pointsCalculation,
    getTierLevels,
    isFunction,
    checkDiscreet,
    getOverlayPermissions,
    setupPermOverlay,
    getTimeZoneOffset,
    compareTwoObjects,
    evaluateExpression,
    getMultiplicationCount,
    fetchTierNameEnums,
    getTierDisplayName,
    canShowDependentData,
    getDependentData
  };
};
