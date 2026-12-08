import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from '@mui/material';
import { Button, Box, Typography, Dialog, Paper, Drawer } from '@lm-org/rds';
import { Add as AddIcon } from '@mui/icons-material';
import moment from 'moment';
import DynamicTable from '../../../shared/layout/dynamic-table/DynamicTable';
import DynamicForm from '../../../shared/layout/dynamic-form/DynamicForm';
import AddPoints from '../add-points/AddPoints';
import DialogBox from '../../../shared/layout/dialog-box/DialogBox';
import Banner from '../../../shared/layout/banner/Banner';
import { useMemberAccount, useMember, useUiConfig, useProgram, useAlert, useUtils, useDynamicFilter,useDynamicPipe } from '@/hooks';

const PointsSummary: React.FC = () => {
  const { id: memberId } = useParams<{ id: string }>();
  const [elementData, setElementData] = useState<any[]>([]);
  const [programChoosen, setProgramChoosen] = useState<string>('');
  const [currentFilter, setCurrentFilter] = useState<any>(null);
  const [quickFilters, setQuickFilters] = useState<any[]>([]);
  const [pursesFilter, setPursesFilter] = useState<any[]>([]);
  const [permissions, setPermissions] = useState<any>({});
  const [permissionsLoaded, setPermissionsLoaded] = useState<boolean>(false);
  const [rowFilters, setRowFilters] = useState<any[]>([]);
  const [addPointConfig, setAddPointConfig] = useState<any>({});
  const [config, setConfig] = useState<any>(null);
  const [currentPurse, setCurrentPurse] = useState<string>('');
  const [allPurses, setAllPurses] = useState<any[]>([]);
  const [purses, setPurses] = useState<any[]>([]);
  const [memberData, setMemberData] = useState<any[]>([]);
  const [formRefKey, setFormRefKey] = useState<any>('');
  const [showAddPoints, setShowAddPoints] = useState<boolean>(false);
  const [applyFirstChlidClass, setApplyFirstChlidClass] = useState<boolean>(false);
  const [nonLinkedValues, setNonLinkedValues] = useState<any[]>([]);
  const [linkedValues, setLinkedValues] = useState<any[]>([]);
  const [memberIsLinked, setMemberIsLinked] = useState<boolean>(false);
  const [currentMemberFilter, setCurrentMemberFilter] = useState<any>(null);
  const [memberFilters, setMemberFilters] = useState<any[]>([]);
  const [addLinkedBalances, setAddLinkedBalances] = useState<boolean>(false);
  const [recordDataSource, setRecordDataSource] = useState<any[]>([]);
  const [isGroup, setIsGroup] = useState<boolean>(false);
  const isGroupRef = useRef<boolean>(false);
  const [prgCardTypes, setPrgCardTypes] = useState<any>({});
  const [linkedSummaryByLIDTitle, setLinkedSummaryByLIDTitle] = useState<string>('LoyaltyID');
  const [periodDialogOpen, setPeriodDialogOpen] = useState<boolean>(false);
  const [periodData, setPeriodData] = useState<any[]>([]);
  const [periodHeader, setPeriodHeader] = useState<string>('');
  const [periodConfig, setperiodConfig] = useState<any>();
  const [fetchedProgramIds, setFetchedProgramIds] = useState<string>('');
  const [initializedMemberId, setInitializedMemberId] = useState<string>('');
  const [configKeys, setConfigKeys] = useState<string[]>([]);
  const [selectedInput, setSelectedInput] = useState<any>({});
  const [parentConfig, setParentConfig] = useState<string>('point-summary');
  const [tabName, setTabName] = useState<string>('Points Summary');
  const [configurations, setConfigurations] = useState<any>({});
  const [pointsSummaryConfig, setPointsSummaryConfig] = useState<any>({});
  const isPopulatingPursesRef = useRef<boolean>(false);
  const lastFetchedFilterRef = useRef<string>('');
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [drawerContent, setDrawerContent] = useState<React.ReactNode>(null);
  const [drawerTitle, setDrawerTitle] = useState<string>('');
  const [showRecordDrawer, setShowRecordDrawer] = useState<boolean>(false);

  const { getMemberPrograms, generateProgramDetails, getUserPermissions, getLinkedMembers, fetchLoyaltyInfoAsync } = useMemberAccount();
  const { getListViewConfig, getListViewRowFilters, getAddPointsConfig, getConfig, getCurrDecConf, getZeroDecConf, getDecConf, getConfigKeys, importConfig, getChildConfig } = useUiConfig();
  const { populateMember, populateLoyaltyIds } = useMember();
  const { populateProgramPurses } = useProgram();
  const { errorAlert, successAlert } = useAlert();
  const { getOverlayPermissions } = useUtils();
  const { isAllowed: filterIsAllowed } = useDynamicFilter();
  const { currency: formatCurrency, number: formatNumber } = useDynamicPipe();
  
  // Track previous drawer state to detect when it closes
  const prevDrawerOpenRef = useRef<boolean>(false);

  // Helper function to get multiplication count
  const getMultiplicationCount = (base: number, multiplier: number): number => {
    let count = 0;
    let temp = multiplier;
    while (temp % base === 0 && temp > 0) {
      temp = temp / base;
      count++;
    }
    return count;
  };

  useEffect(() => {
    const initialize = async () => {
      // Prevent multiple initializations for the same memberId
      if (!memberId || memberId === initializedMemberId) {
        return;
      }
      
      // Reset fetched program IDs and filter cache when member changes
      setFetchedProgramIds('');
      lastFetchedFilterRef.current = '';
      
      const listConfig = await getListViewConfig('point-summary');
      const configurationsValue = await getChildConfig('configurations', 'point-summary') || {};
      const tabNameValue = configurationsValue.tabName || 'Points Summary';
      const pointsSummaryConfigValue = await getConfig('point-summary') || {};
      setConfigurations(configurationsValue);
      setTabName(tabNameValue);
      setPointsSummaryConfig(pointsSummaryConfigValue);
      setConfig(listConfig);
      if(listConfig.actions && listConfig.actions.length) {
        const groupValue = listConfig.actions.find((a: any) => a.isGroup) ? true : false;
        setIsGroup(groupValue);
        isGroupRef.current = groupValue;
      }
      setShowAddPoints(listConfig.showAddPoints);
      setApplyFirstChlidClass(listConfig.applyFirstChlidClass || false);
      setRowFilters(getListViewRowFilters('point-summary'));
      
      // Get add point config and store it immediately
      const addPointsConfig = getAddPointsConfig('point-summary') || {};
      setAddPointConfig(addPointsConfig);
      
      const cardTypes = await getConfig('card-types') || {};
      setPrgCardTypes(cardTypes);
      const memberFiltersList: any[] = [];
      const currentMemberFilterValue: any = {};
      setAddLinkedBalances(listConfig.addLinkedBalances || false);
      setLinkedSummaryByLIDTitle(listConfig.linkedSummaryByLIDTitle || 'LoyaltyID');
      
      if (listConfig.showMemberFilters && listConfig.memberFilters && listConfig.memberFilters.length) {
        listConfig.memberFilters.forEach((p: string) => {
          memberFiltersList.push({ name: p, active: false });
        });
        setMemberFilters(memberFiltersList);
      }

      // Set available config keys - ensure config is loaded first
      await importConfig();
      const keys = getConfigKeys();
      setConfigKeys(Array.isArray(keys) ? keys : []);
      
      // Fetch member info after we've set up all the configurations
      // Pass memberFiltersList and listConfig directly since state hasn't updated yet
      await fetchMemberinfo(memberFiltersList, listConfig);
      
      // Mark this memberId as initialized
      setInitializedMemberId(memberId);
    };

    initialize();
  }, [memberId]);

  // Load permissions separately like AccountSummary
  useEffect(() => {
    const loadPermissions = async () => {
      if (!memberId) return;
      
      const memberActPrefs = (await getOverlayPermissions(memberId)) || {};
      const perms = await getUserPermissions();
      const mergedPerms = {...perms, ...memberActPrefs};
      setPermissions({
        activity: mergedPerms['Activity'] || {},
        adjustBalances: mergedPerms['MCP_ACT_Adjust_Balances'] || {},
        adjustReceipts: mergedPerms['MCP_ACT_Adjust_Receipts'] || {},
        issueComp: mergedPerms['MCP_ACT_Issue_Comp'] || {},
        mcpTransferIn: mergedPerms['MCP_ACT_TransferIn'] || {},
        mcpTransferOut: mergedPerms['MCP_ACT_TransferOut'] || {}
      });
      setPermissionsLoaded(true);
    };
    loadPermissions();
  }, [memberId, getUserPermissions, getOverlayPermissions]);

  const fetchMemberinfo = async (memberFiltersListParam?: any[], configParam?: any): Promise<any> => {
    let programs = getMemberPrograms();
    let linkedMembers: any[] = [];
    if (!programs.length) {
      const result = await generateProgramDetails(memberId!);
      programs = result.programs || [];
      // Use linkedMembers from the return value to avoid timing issues
      linkedMembers = result.linkedMembers || [];
    } else {
      // If programs already exist, get linkedMembers from state
      linkedMembers = getLinkedMembers();
    }
    // Use the passed parameter if available, otherwise fall back to state
    const filtersToUse = memberFiltersListParam !== undefined ? memberFiltersListParam : memberFilters;
    const configToUse = configParam !== undefined ? configParam : config;
    const isLinked = linkedMembers.length > 1;
    setMemberIsLinked(isLinked);
    
    let memberFiltersCopy = [...filtersToUse];
    if (!isLinked) {
      memberFiltersCopy = memberFiltersCopy.filter((filter: any) => filter.name !== 'Linked Balances');
    }
    
    // Update memberFilters state with the filtered list
    setMemberFilters(memberFiltersCopy);
    
    // Ensure we have a valid currentMemberFilter
    if (configToUse && configToUse.showMemberFilters) {
      let currentFilterValue = isLinked 
        ? memberFiltersCopy.find((p: any) => p.name === 'Linked Balances')
        : memberFiltersCopy.find((p: any) => p.name === configToUse.currentMemberFilter);
      
      // If we didn't find a matching filter, use the first one
      if (!currentFilterValue && memberFiltersCopy.length > 0) {
        currentFilterValue = memberFiltersCopy[0];
      }
      
      if (currentFilterValue) {
        memberFiltersCopy = memberFiltersCopy.map((filter: any) => ({
          ...filter,
          active: filter.name === currentFilterValue.name
        }));
        // Find the updated filter from the new array to ensure we have the latest reference
        const updatedFilter = memberFiltersCopy.find((f: any) => f.name === currentFilterValue.name);
        setMemberFilters(memberFiltersCopy);
        setCurrentMemberFilter(updatedFilter || currentFilterValue);
      } else {
        // Create a default filter if we have no options
        setCurrentMemberFilter({ name: 'Default', active: true });
      }
    } else {
      // Ensure we always have a default filter even if showMemberFilters is false
      setCurrentMemberFilter({ name: 'Default', active: true });
    }
    
    setQuickFilters(programs);
    
    // Find and set the active filter, then call populatePurses
    let activeFilter: any = null;
    const programsWithPage = programs.map((filter: any) => {
      // Create a mutable copy of the filter
      const mutableFilter = { ...filter, currentPage: 'pointSummary' };
      if (filter.active) {
        activeFilter = JSON.parse(JSON.stringify(mutableFilter));
      }
      return mutableFilter;
    });
    
    // Update the quickFilters state with the new mutable filters
    setQuickFilters(programsWithPage);
    
    if (activeFilter) {
      setCurrentFilter(activeFilter);
      // Call populatePurses with the filter directly since state hasn't updated yet
      await populatePursesWithFilter(activeFilter, isLinked, memberFiltersCopy, configParam);
    }
  };

  const getAvailBalance = (purse: any) => {
    let availBalance = purse.availBalance;
    purse.lockedPoints && purse.lockedPoints.forEach((ele: any) => {
      if (new Date(ele.lockedTillDate).getTime() > new Date().getTime()) {
        availBalance = availBalance - ele.points;
      }
    });
    return availBalance;
  };

  const populatePursesWithFilter = async (filter: any, isLinked?: boolean, memberFiltersCopy?: any[], config?: any): Promise<any> => {
    const linkedStatus = isLinked !== undefined ? isLinked : memberIsLinked;
    const filterKey = filter ? `${filter.programName}_${JSON.stringify(filter.memberIds)}_${linkedStatus}` : 'none';
    
    if (!filter) return;
    
    // Prevent concurrent calls
    if (isPopulatingPursesRef.current) {
      return;
    }
    
    // Prevent fetching the same data again
    if (lastFetchedFilterRef.current === filterKey) {
      return;
    }
    
    // Set the flags immediately before any async operations
    isPopulatingPursesRef.current = true;
    lastFetchedFilterRef.current = filterKey;
    
    try {
      const memberFiltersList = memberFiltersCopy !== undefined ? memberFiltersCopy : memberFilters;
    let memberIds: string[] = [];
    // Handle both nested array and flat array cases
    if (filter.memberIds && filter.memberIds.length > 0) {
      if (Array.isArray(filter.memberIds[0])) {
        filter.memberIds.forEach((ele: string[]) => {
          memberIds = memberIds.concat(ele);
        });
      } else {
        // If it's already a flat array, use it directly
        memberIds = filter.memberIds;
      }
    }
    
    let params = {
      populate: JSON.stringify([{path: "program", select: "name"}, {path: "purses.policyId"}]),
      query: JSON.stringify({ _id: { $in: memberIds } })
    };
    
    let memberDataResults: any;
    try {
      memberDataResults = await populateMember(params);
    } catch (err: any) {
      let errMsg = err.errorMessage || 'Unable to fetch member purses';
      errorAlert(errMsg);
      memberDataResults = [];
    }
    
    let pursesList: any[] = [];
    setMemberData(JSON.parse(JSON.stringify(memberDataResults)));
    memberDataResults.forEach((member: any) => {
      const memberPurses = member.purses.map((purse: any) => { purse.member = member._id; return purse });
      let deferredDebits = member.purses.find((a: any) => a.name === 'Deferred Debits');
      let rewardsPoints = member.purses.find((b: any) => b.name === 'Rewards Points');
      if (rewardsPoints) {
        rewardsPoints.dollarValue = Math.trunc(rewardsPoints.availBalance) / 100;
      }
      if (deferredDebits && rewardsPoints) {
        rewardsPoints.balance -= deferredDebits.balance;
        rewardsPoints.accruedPoints -= deferredDebits.accruedPoints;
        rewardsPoints.redeemedPoints -= deferredDebits.redeemedPoints;
      }
      if (memberPurses && memberPurses.length) {
        pursesList = pursesList.concat(memberPurses.filter((p: any) => {
          return (p && p.policyId && !(p.policyId.ext && p.policyId.ext.hideInMCP));
        }));
      }
    });
    
    setProgramChoosen(filter.programName);
    let linkedPurseMap: Record<string, any> = {};
    let nonLinkedPurseMap: Record<string, any> = {};
    setPurses(JSON.parse(JSON.stringify(pursesList)));
    pursesList.forEach((purse: any) => {
      let policyId = purse.policyId._id.toString();
      let availBalance = getAvailBalance(purse);
      if (!linkedPurseMap[policyId] && !nonLinkedPurseMap[policyId]) {
        if (!(purse.policyId.ext && purse.policyId.ext.sortOrderInMCP)) {
          if (!(purse && purse.policyId && purse.policyId.ext)) {
            purse.policyId.ext = {};
          }
          purse.policyId.ext.sortOrderInMCP = pursesList.length;
        }
        nonLinkedPurseMap[policyId] = {
          name: purse.name,
          policyId: purse.policyId,
          _id: purse._id,
          balance: 0,
          availBalance: 0,
          pendingBalance: 0,
          dollarValue: 0,
          accruedPoints: 0
        };
        linkedPurseMap[policyId] = {
          name: purse.name,
          policyId: purse.policyId,
          _id: purse._id,
          balance: 0,
          availBalance: 0,
          pendingBalance: 0,
          dollarValue: 0,
          accruedPoints: 0,
          record: []
        };
      }
      // Match Angular: check if purse belongs to current member OR if we're not adding linked balances
      // Convert both to strings for reliable comparison
      const purseMemberId = (purse.member || '') + '';
      const currentMemberIdStr = (memberId || '') + '';
      if (purseMemberId === currentMemberIdStr || !config.addLinkedBalances) {
        nonLinkedPurseMap[policyId].balance = purse.balance;
        nonLinkedPurseMap[policyId].availBalance = availBalance;
        nonLinkedPurseMap[policyId].accruedPoints = purse.accruedPoints;
        nonLinkedPurseMap[policyId].pendingBalance = purse.balance - availBalance;
        nonLinkedPurseMap[policyId].dollarValue = purse.dollarValue || 0;
        nonLinkedPurseMap[policyId].accruedPoints = purse.accruedPoints;
        if (purse.lockedPoints && purse.lockedPoints.length) {
          nonLinkedPurseMap[policyId].lockedPoints = purse.lockedPoints;
        }
      }
      if (linkedStatus) {
        linkedPurseMap[policyId].balance += purse.balance;
        linkedPurseMap[policyId].availBalance += availBalance;
        linkedPurseMap[policyId].accruedPoints = purse.accruedPoints;
        linkedPurseMap[policyId].pendingBalance += purse.balance - availBalance;
        linkedPurseMap[policyId].dollarValue += purse.dollarValue || 0;
        linkedPurseMap[policyId].record.push({name: purse.member, value: availBalance});
        linkedPurseMap[policyId].showDetails = true;
        linkedPurseMap[policyId].accruedPoints += purse.accruedPoints;
        
        if (purse.lockedPoints && purse.lockedPoints.length) {
          if (!linkedPurseMap[policyId].lockedPoints) {
            linkedPurseMap[policyId].lockedPoints = [];
          }
          purse.lockedPoints.forEach((lockedPoint: any) => {
            linkedPurseMap[policyId].lockedPoints.push({
              ...lockedPoint,
              memberId: purse.member
            });
          });
        }
      }
    });
    
    setLinkedValues(Object.values(linkedPurseMap));
    setNonLinkedValues(Object.values(nonLinkedPurseMap));
    let pursesToShow: any[] = [];
    const currentMemberFilterValue = currentMemberFilter || (memberFiltersList && memberFiltersList.find((f: any) => f.active));
    if (currentMemberFilterValue) {
      pursesToShow = config.addLinkedBalances 
        ? currentMemberFilterValue.name === 'Linked Balances' ? Object.values(linkedPurseMap) : Object.values(nonLinkedPurseMap)
        : Object.values(nonLinkedPurseMap);
    } else {
      pursesToShow = JSON.parse(JSON.stringify(Object.values(nonLinkedPurseMap)));
    }
    
    let elementDataList = pursesToShow.map((p: any) => {
      // Use ref to get current isGroup value to avoid stale closure
      if (isGroupRef.current && p.policyId.group) {
        p.showPeriodBtn = true;
      }
      return p;
    });
    // Filter and sort the data before setting state
    const filteredData = updatePurseBalanceTableWithData(elementDataList);
    setElementData(filteredData);
    
      // Only fetch program purses if programIds have changed
      const programIdsKey = JSON.stringify([...filter.programIds].sort());
      if (programIdsKey !== fetchedProgramIds) {
        setFetchedProgramIds(programIdsKey);
        fetchProgramPurses(filter.programIds);
      }
      
      setCurrentFilter(JSON.parse(JSON.stringify(filter)));
    } catch (error) {
    } finally {
      isPopulatingPursesRef.current = false;
    }
  };

  const populatePurses = useCallback(async (): Promise<any> => {
    if (!currentFilter) return;
    await populatePursesWithFilter(currentFilter, memberIsLinked, memberFilters);
  }, [currentFilter, memberIsLinked, memberFilters]);


  // Listen for drawer close events to repopulate purses (matching Angular behavior)
  useEffect(() => {
    if (prevDrawerOpenRef.current && !isDrawerOpen) {
      lastFetchedFilterRef.current = '';
      setShowRecordDrawer(false);
      setTimeout(() => {
        populatePurses();
      }, 1000);
    }
    prevDrawerOpenRef.current = isDrawerOpen;
  }, [isDrawerOpen, populatePurses]);

  // Force border-radius to 0 when drawer opens (fixes issue when navigating from feedx)
  useEffect(() => {
    if (isDrawerOpen) {
      // Use setTimeout to ensure DOM is ready
      const timer = setTimeout(() => {
        const drawerElements = document.querySelectorAll('.mcp-drawer-component, .mcp-drawer-component *');
        drawerElements.forEach((el: any) => {
          if (el && el.style) {
            el.style.borderRadius = '0px';
          }
        });
      }, 0);
      
      return () => clearTimeout(timer);
    }
  }, [isDrawerOpen]);

  const updatePurseBalanceTableWithData = (data: any[]): any[] => {
    let filteredData = data.filter((purse: any) => purse.policyId
      && new Date(purse.policyId.expirationDate).getTime() >= new Date().getTime()
      && filterIsAllowed(purse, rowFilters));
    let noOfPurses = filteredData.length;
    filteredData = filteredData.sort((a: any, b: any) => {
      a = (a.policyId && a.policyId.ext && a.policyId.ext.sortOrderInMCP) || noOfPurses;
      b = (b.policyId && b.policyId.ext && b.policyId.ext.sortOrderInMCP) || noOfPurses;
      return compare(a, b, true);
    });
    return filteredData;
  };

  const updatePurseBalanceTable = (): void => {
    const filteredData = updatePurseBalanceTableWithData(elementData);
    setElementData(filteredData);
  };

  const compare = (a: any, b: any, isAsc: boolean) => {
    return (a < b ? -1 : 1) * (isAsc ? 1 : -1);
  };

  const fetchProgramPurses = async (programIDs: string[]): Promise<void> => {
    let params: any = {
      query: JSON.stringify({
        program: { $in: programIDs},
        expirationDate: {$gte: new Date()},
        'ext.hideInMCP': {$ne: true}
      })
    };
    
    const configToUse = addPointConfig || {};
    
    if (configToUse.queryOptions && Object.keys(configToUse.queryOptions).length) {
      Object.assign(params, configToUse.queryOptions);
    }
    
    try {
      const programPurses = await populateProgramPurses(params);
      
      
      // Safely get option-filters or use an empty array if it doesn't exist
      const optionFilters = configToUse['option-filters'] || [];
      
      // Filter the program purses using the option filters
      const filtered = programPurses.filter((row: any) => filterIsAllowed(row, optionFilters));
      setPursesFilter(filtered);
    } catch(err: any) {
      let errMsg = err.errorMessage || 'Unable to fetch purses';
      errorAlert(errMsg);
      setPursesFilter([]);
    }
  };

  const applyProgramFilter = async (filter: any,cfg: any, purseFilter?: any): Promise<void> => {
    const newFilter = JSON.parse(JSON.stringify(filter));
    setCurrentFilter(newFilter);
    
    // Reset the cache when user explicitly changes filters
    lastFetchedFilterRef.current = '';
    
    let updatedMemberFilters = memberFilters;
    let activeMemberFilter = currentMemberFilter;
    
    if (config && config.showMemberFilters && purseFilter) {
      updatedMemberFilters = memberFilters.map((p: any) => {
        p.active = false;
        return p;
      });
      purseFilter.active = true;
      activeMemberFilter = purseFilter;
      setCurrentMemberFilter(purseFilter);
      setMemberFilters(updatedMemberFilters);
    }
    
    if (config && config.showMemberFilters) {
      const memberFilterToUse = activeMemberFilter || currentMemberFilter;
      let purses = memberFilterToUse && memberFilterToUse.name === 'Linked Balances' ? linkedValues : nonLinkedValues;
      let pursesToShow = purses.map((p: any) => {
        // Use ref to get current isGroup value to avoid stale closure
        if (isGroupRef.current && p.policyId.group) {
          p.showPeriodBtn = true;
        }
        return p;
      });
      // Apply filtering and sorting like populatePurses does
      const filteredData = updatePurseBalanceTableWithData(pursesToShow);
      setElementData(filteredData);
    } else {
      await populatePursesWithFilter(newFilter, memberIsLinked, updatedMemberFilters);
    }
  };

  const getElementBalance = (element: any, configField?: any) => {
    const sign = (element.policyId && element.policyId.reverseSign) ? -1 : 1;
    let field = configField ? configField.field : 'availBalance';
    let balance = ((element[field] || (configField ? configField.default : 0)) / (((element.policyId && element.policyId.ptMultiplier) || 1) * sign));
    
    // Fix for -0 display issue: Convert -0 to 0
    if (Object.is(balance, -0)) {
      balance = 0;
    }
    
    if(element.name === 'Rewards Points' && field === 'dollarValue'){
      let balance1 = balance.toString();
      if (balance1.indexOf('.') !== -1) {
        balance1 = balance1.slice(0, (balance1.indexOf('.')) + 3);
      }
      balance = Number(balance1);
      return formatCurrency(balance, { locale: 'en-US', subType: 'currencyCode' }, {}, getCurrDecConf());
    }
    
    let pipe = 'currency';
    let currencyCode = element.policyId && element.policyId.ext && element.policyId.ext.ptsCurrCode;
    let decimalsConf;
    if (config && config.decimalsConf === 'curr') {
      decimalsConf = getCurrDecConf();
    } else if (config && config.decimalsConf === 'zero') {
      decimalsConf = getZeroDecConf();
    } else {
      decimalsConf = getZeroDecConf();
    }
    
    if (config && config.applyDecFromMul && element.policyId && element.policyId.ptMultiplier && element.policyId.ptMultiplier % 10 === 0) {
      const mulCount = getMultiplicationCount(10, element.policyId.ptMultiplier);
      decimalsConf = `1.${mulCount}-${mulCount}`;
    }
    
    if (currencyCode) {
      return formatCurrency(balance, { locale: 'en-US', subType: 'currencyCode' }, { currencyCode }, decimalsConf);
    }
    
    if (config && config.applyDecFromMul && element.policyId && element.policyId.ptMultiplier && element.policyId.ptMultiplier % 10 === 0) {
      if (configField && configField.roundUpTo >= 0) {
        return formatNumber(balance, 'en-US', `1.0-${configField.roundUpTo}`);
      }
      return balance.toFixed(getMultiplicationCount(10, element.policyId.ptMultiplier));
    }
    
    return formatNumber(balance, 'en-US', configField?.pipe === 'number' ? decimalsConf : undefined);
  };

  const getPrimaryLid = (lids: any[], type: any) => {
    let res;
    let currTypeLids = lids.filter((x: any) => x.name === type);
    if (currTypeLids.length) {
      res = (currTypeLids.find((x: any) => x.primary) || currTypeLids[0]).loyaltyId;
    }
    return res;
  };

  const openRecordSideNav = async (purseId: any) => {
    let activePurse = purses.find((p: any) => p._id === purseId);
    setCurrentPurse(activePurse.name);
    let dataSource: any[] = [];
    let params = {
      query: JSON.stringify({memberId: {$in: memberData.map((m: any) => m._id)}}),
      select: 'memberId,loyaltyId,name'
    };
    let loyaltyIds: any[] = [];
    try {
      loyaltyIds = await populateLoyaltyIds(params);
    } catch (err: any) {
      let errMsg = err.errorMessage || 'Unable to fetch loyaltyIds';
      errorAlert(errMsg);
    }
    
    // Match Angular behavior: create a copy, mutate it, then reorder
    let memberDataCopy = [...memberData];
    let currentMemIndex = memberDataCopy.findIndex((x: any) => x._id === memberId);
    let currentmemberData = memberDataCopy.splice(currentMemIndex, currentMemIndex + 1);
    let reorderedMemberData = [...currentmemberData, ...memberDataCopy];
    
    reorderedMemberData.forEach((member: any) => {
      let purse = member.purses.find((p: any) => p.name === activePurse.name);
      let deferredDebitsPurse = member.purses.find((p: any) => p.name === 'Deferred Debits');
      if (purse) {
        purse.availBalance = getAvailBalance(purse);
        let totalValue = getBalance(purse, 'balance');
        let availValue = getBalance(purse, 'availBalance');
        if (purse.name === 'Rewards Points' && deferredDebitsPurse) {
          deferredDebitsPurse.availBalance = getAvailBalance(deferredDebitsPurse);
          totalValue = totalValue - getBalance(deferredDebitsPurse, 'balance');
          availValue = availValue - getBalance(deferredDebitsPurse, 'availBalance');
        }
        let pendingValue = totalValue - availValue;
        let loyaltyId;
        let lids = loyaltyIds.filter((x: any) => x.memberId === member._id);
        if (lids.length) {
          if (prgCardTypes && prgCardTypes.default) {
            loyaltyId = getPrimaryLid(lids, prgCardTypes.default);
          }
          if (!loyaltyId) {
            if (prgCardTypes && prgCardTypes.alt) {
              loyaltyId = getPrimaryLid(lids, prgCardTypes.alt);
            }
            if (!loyaltyId) {
              loyaltyId = lids[0].loyaltyId;
            }
          }
        }
        dataSource.push({
          loyaltyId,
          balance: getFormattedValue(purse, totalValue),
          availBalance: getFormattedValue(purse, availValue),
          pendingBalance: getFormattedValue(purse, pendingValue)
        });
      }
    });
    setRecordDataSource(dataSource);
    setDrawerTitle(`${activePurse.name} Point Details`);
    
    // Set drawer content directly with dataSource (not state) to ensure immediate display
    // Using the local dataSource variable ensures data is available immediately
    setDrawerContent(
      <Box sx={{ p: 3 }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell align="center">{linkedSummaryByLIDTitle}</TableCell>
                <TableCell align="center">Total Balance</TableCell>
                <TableCell align="center">Available Balance</TableCell>
                <TableCell align="center">Pending Balance</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {dataSource.map((row: any, index: number) => (
                <TableRow key={index}>
                  <TableCell align="center">{row.loyaltyId}</TableCell>
                  <TableCell align="center">{row.balance || 0}</TableCell>
                  <TableCell align="center">{row.availBalance || 0}</TableCell>
                  <TableCell align="center">{row.pendingBalance || 0}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    );
    
    setIsDrawerOpen(true);
  };
  
  const getBalance = (purse: any, field: any) => {
    const sign = (purse.policyId && purse.policyId.reverseSign) ? -1 : 1;
    let baseValue = 0;
    let balance = ((purse[field] || baseValue) / (((purse.policyId && purse.policyId.ptMultiplier) || 1) * sign));
    
    // Fix for -0 display issue: Convert -0 to 0
    if (Object.is(balance, -0)) {
      balance = 0;
    }
    
    return balance;
  };

  const getFormattedValue = (purse: any, value: any) => {
    // Fix for -0 display issue: Convert -0 to 0
    if (Object.is(value, -0)) {
      value = 0;
    }
    
    let pipe = 'currency';
    let currencyCode = purse.policyId && purse.policyId.ext && purse.policyId.ext.ptsCurrCode;
    let decimalsConf = getCurrDecConf();
    
    if (config && config.applyDecFromMul && purse.policyId && purse.policyId.ptMultiplier && purse.policyId.ptMultiplier % 10 === 0) {
      const mulCount = getMultiplicationCount(10, purse.policyId.ptMultiplier);
      decimalsConf = `1.${mulCount}-${mulCount}`;
    }
    
    if (currencyCode) {
      return formatCurrency(value, { locale: 'en-US', subType: 'currencyCode' }, { currencyCode }, decimalsConf);
    }
    return formatNumber(value, 'en-US', getDecConf());
  };

  const openSideNav = async (formRefKeyValue?: any, parentConfigValue?: string, formRefKeyParam?: string) => {
    const keyToUse = formRefKeyParam || formRefKeyValue || formRefKey;
    const parentConfigToUse = parentConfigValue || parentConfig;
    setFormRefKey(keyToUse);
    setParentConfig(parentConfigToUse);
    if (keyToUse === 'add-points' || showAddPoints) {
      setDrawerContent(
        <AddPoints 
          currentFilter={currentFilter}
          data={pursesFilter}
          memberId={memberId}
          onClose={closeDrawer}
        />
      );
      setDrawerTitle(addPointConfig.label || 'Add Points');
    } else {
      setDrawerContent(
        <DynamicForm
          refKey={keyToUse}
          currentFilter={currentFilter}
          handlers={handlers}
          memberId={memberId}
          selectedInput={selectedInput}
          parentConfig={parentConfigToUse}
          onClose={closeDrawer}
        />
      );
      // Set title based on form type - you may want to customize this
      const configData = await getConfig(parentConfigToUse);
      setDrawerTitle(configData[keyToUse]?.title || 'Form');
    }  
    setIsDrawerOpen(true);
  };

  const closeDrawer = () => {
    setIsDrawerOpen(false);
    setDrawerContent(null);
    setDrawerTitle('');
    setShowRecordDrawer(false);
  };

  const updateActivityType = (cfg: any, doc: any) => {
    let purseName = doc.purse.name;
    if (purseName === 'Rewards Points') {
      doc.type = 'RP Adjustment';
    } else {
      doc.type = 'TC Adjustment';
    }
    return doc;
  };

  const syncAmountAndCovers = (element: any, doc: any): any => {
    let value = doc[element.field];
    let defDrlVal = (doc['item'] && doc['item'].ext && doc['item'].ext.defDlrVal) || 1;
    if (element.field === 'covers') {
      doc['amount'] = value ? (value * defDrlVal) : undefined;
    } else if (element.field === 'amount') {
      if (value) {
        let result = value / defDrlVal;
        doc['covers'] = Math.round(result);
        if (doc['covers'] === 0) {
          doc['covers'] = result > 0 ? Math.ceil(result) : Math.floor(result);
        }
      } else {
        doc['covers'] = undefined;
      }
    }
    return doc;
  };

  const showPeriod = async (data: any, configPeriod: any) => {
    let params = {
      query: JSON.stringify({
        group: data.policyId.group,
        program: data.policyId.program,
        periodEndDate: {$lt: data.policyId.periodStartDate}
      })
    };
    let currentGroupedPurse = data.policyId.group;
    let policies = await populateProgramPurses(params);
    let allPursesData = await getAllPurses();
    let periodDataSource = allPursesData.filter((purse: any) => {
      return policies.find((policy: any) => policy._id.toString() === purse.policyId._id.toString());
    });
    const sortedPeriodDataSource = periodDataSource.sort((a: any, b: any) => {
      const dateA = new Date(a.policyId.periodCloseDate).getTime();
      const dateB = new Date(b.policyId.periodCloseDate).getTime();
      return dateB - dateA;
    });
    console.log('sortedPeriodDataSource', sortedPeriodDataSource, currentGroupedPurse);
    setPeriodData(sortedPeriodDataSource);
    setPeriodHeader(currentGroupedPurse);
    setperiodConfig(configPeriod || config?.childConfig);
    setPeriodDialogOpen(true);
  };

  const getAllPurses = async () => {
    let memIds = currentFilter.memberIds[0];
    let params = {
      populate: JSON.stringify({path: "purses.policyId"}),
      query: JSON.stringify({
        _id: memIds
      }),
      group: 'false'
    };
    try {
      let memberDataResults = await populateMember(params);
      memberDataResults.forEach((member: any) => {
        member.purses.forEach((purse: any) => purse.availBalance = getAvailBalance(purse));
      });
      let mainMember = memberDataResults.find((m: any) => m._id.toString() === memberId!.toString());
      // Match Angular: check currentMemberFilter.name directly without null checks
      if (currentMemberFilter && currentMemberFilter.name === 'Linked Balances') {
        memberDataResults.forEach((linkMem: any) => {
          if (linkMem._id.toString() !== mainMember._id.toString()) {
            linkMem.purses.forEach((linkPurse: any) => {
              let matchingPurse = mainMember.purses.find((mainPurse: any) => linkPurse.policyId._id.toString() === mainPurse.policyId._id.toString());
              if (matchingPurse) {
                matchingPurse.availBalance += linkPurse.availBalance;
              }
            });
          }
        });
      }
      return mainMember && mainMember.purses;
    } catch(err: any) {
      let errMsg = err.errorMessage || 'Unable to fetch member data';
      errorAlert(errMsg);
      return [];
    }
  };

  const onSortData = (sort: any) => {
    let noOfPurses = elementData.length;
    let data = elementData.sort((a: any, b: any) => {
      a = (a.policyId && a.policyId.ext && a.policyId.ext.sortOrderInMCP) || noOfPurses;
      b = (b.policyId && b.policyId.ext && b.policyId.ext.sortOrderInMCP) || noOfPurses;
      return compare(a, b, sort.direction !== 'desc');
    });
    return data;
  };

  // Get locked points that aren't expired
  const getLockedPoints = (purse: any): any[] => {
    if (!purse || !purse.lockedPoints || !purse.lockedPoints.length) {
      return [];
    }
    let lockedPointsData: any[] = [];
    purse.lockedPoints.forEach((point: any) => {
      if (new Date(point.lockedTillDate).getTime() > new Date().getTime()) {
        lockedPointsData.push({
          ...point,
          parentPurse: purse,
          style: "max-width-80"
        });
      }
    });
    return lockedPointsData;
  };

  // Check if a purse has locked points
  const hasLockedPoints = (purse: any): boolean => {
    return purse && 
           purse.lockedPoints && 
           purse.lockedPoints.length > 0 && 
           purse.lockedPoints.some((point: any) => new Date(point.lockedTillDate).getTime() > new Date().getTime());
  };

  // Unlock points functionality
  const unlockPoints = async (lockedPoint: any) => {
    if (!lockedPoint || !lockedPoint.parentPurse) {
      errorAlert('Invalid locked point data');
      return;
    }
    
    // Match Angular: use moment format instead of toISOString
    const currentDate = moment(new Date()).format('YYYY-MM-DDTHH:mm:ss.SSS');
    const unlockConfig = await getConfig('unlock-points');
    if (!unlockConfig || !unlockConfig.template) {
      errorAlert('Unlock points configuration not found');
      return;
    }
    
    try {
      const loyaltyInfo = await fetchLoyaltyInfoAsync(memberId!);
      const loyaltyID = loyaltyInfo.loyaltyID || loyaltyInfo.altID;
      const activity = {
        loyaltyID: loyaltyID,
        type: unlockConfig.template.type,
        srcChannelType: unlockConfig.template.srcChannelType,
        srcChannelID: unlockConfig.template.srcChannelID,
        value: lockedPoint.points,
        couponCode: lockedPoint.tag,
        reasonCode: unlockConfig.template.reasonCode,
        externalTxnId: (unlockConfig.extTxnPrefix || 'mcpUnlockPoints-') + lockedPoint._id,
      };
      
      await fetch('/api/member/activity', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(activity)
      });
      
      setTimeout(() => {
        populatePurses();
      }, 1000);
      
      successAlert(unlockConfig.successMessage || 'Points unlocked successfully.');
    } catch (err: any) {
      errorAlert(unlockConfig.errorMessage || 'Error while unlocking points.');
    }
  };

  // Check if a specific configuration exists
  const hasConfig = (ref: string): boolean => {
    return pointsSummaryConfig[ref] ? true : false;
  };

  // Transfer in functionality
  const transferIn = (data: any, action: any) => {
    setSelectedInput(data);
    openSideNav('', parentConfig, action?.ref || '');
  };

  // Transfer out functionality
  const transferOut = (data: any, action: any) => {
    setSelectedInput(data);
    openSideNav('', parentConfig, action?.ref || '');
  };

  const handlers = useMemo(() => ({
    sortHandler: onSortData,
    getElementBalance,
    applyProgramFilter,
    clickHandler: openRecordSideNav,
    populatePurses,
    updateActivityType,
    syncAmountAndCovers,
    showPeriod,
    getLockedPoints,
    hasLockedPoints,
    unlockPoints,
    transferIn,
    transferOut
  }), [onSortData, getElementBalance, applyProgramFilter, openRecordSideNav, populatePurses, updateActivityType, syncAmountAndCovers, showPeriod, getLockedPoints, hasLockedPoints, unlockPoints, transferIn, transferOut]);

  const hasPermissions = (permName: any, permValue: any) => {
    return permissions && permissions[permName] && permissions[permName][permValue] ? true : false;
  };

  // Ensure we have valid member filter and current filter for the table
  const safeCurrentMemberFilter = currentMemberFilter || { name: 'Default', active: true };
  const safeMemberFilters = memberFilters.length > 0 ? memberFilters : [{ name: 'Default', active: true }];

  return (
    <Box>
      <Banner memberId={memberId} name="points-summary" />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: '17px' }}>
        <Typography variant="title-large" className="m-0 host-large-title">{tabName}</Typography>
        {permissionsLoaded && permissions && Object.keys(permissions).length > 0 && (
          <Box sx={{ mr: 2, display: 'flex', gap: 1 }}>
            {hasPermissions('activity','create') && (
            <>
              {showAddPoints && (
                <Button
                  variant="filled"
                  color="primary"
                  startIcon={<AddIcon />}
                  onClick={() => openSideNav('add-points')}
                >
                  { addPointConfig.label || 'Add Points' }
                </Button>
              )}
              {hasConfig('adjust-spend') && !showAddPoints && hasPermissions('adjustReceipts','update') && (
                <Button
                  variant="filled"
                  color="primary"
                  startIcon={<AddIcon />}
                  onClick={() => openSideNav('', parentConfig, 'adjust-spend')}
                  sx={{ ml: 1 }}
                >
                  Adjust Receipts
                </Button>
              )}
              {hasConfig('adjust-points') && !showAddPoints && hasPermissions('adjustBalances','update') && (
                <Button
                  variant="filled"
                  color="primary"
                  startIcon={<AddIcon />}
                  onClick={() => openSideNav('', parentConfig, 'adjust-points')}
                  sx={{ ml: 1 }}
                >
                  Adjust Balances
                </Button>
              )}
              {hasConfig('issue-reward') && hasPermissions('issueComp','update') && !showAddPoints && (
                <Button
                  variant="filled"
                  color="primary"
                  startIcon={<AddIcon />}
                  onClick={() => openSideNav('', parentConfig, 'issue-reward')}
                  sx={{ ml: 1 }}
                >
                  Issue Reward
                </Button>
              )}
              {hasConfig('transfer-in') && permissions.mcpTransferIn && permissions.mcpTransferIn.update && (
                <Button
                  variant="filled"
                  color="primary"
                  startIcon={<AddIcon />}
                  onClick={() => openSideNav('', parentConfig, 'transfer-in')}
                  sx={{ ml: 1 }}
                >
                  Transfer In
                </Button>
              )}
              {hasConfig('transfer-out') && permissions.mcpTransferOut && permissions.mcpTransferOut.update && (
                <Button
                  variant="filled"
                  color="primary"
                  startIcon={<AddIcon />}
                  onClick={() => openSideNav('', parentConfig, 'transfer-out')}
                  sx={{ ml: 1 }}
                >
                  Transfer Out
                </Button>
              )}
            </>
            )}
          </Box>
        )}
      </Box>
      <Box 
        sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}
        className={hasPermissions('activity','create') && applyFirstChlidClass ? 'mgm-points-summary' : ''}
      >
        {config && (
          <DynamicTable
            config={config}
            rows={elementData}
            handlers={handlers}
            quickFilters={quickFilters}
            currentFilters={currentFilter}
            memberIsLinked={memberIsLinked}
            memberFilters={safeMemberFilters}
            currentMemberFilter={currentMemberFilter}
            currentProgram={programChoosen}
            permissions={permissions}
            parentConfig={parentConfig}
          />
        )}
      </Box>

      {/* Period Dialog */}
      <DialogBox
        open={periodDialogOpen}
        onClose={() => setPeriodDialogOpen(false)}
        viewType={periodConfig && periodConfig.viewType || "listView"}
        header={periodHeader}
        rows={periodData}
        handlers={{ getElementBalance }}
        configName={periodConfig && periodConfig.childConfig}
        parentConfig={parentConfig}
      />

      {/* Drawer for forms and add points */}
      <Drawer
        open={isDrawerOpen}
        onClose={closeDrawer}
        title={drawerTitle}
        showCloseButton={true}
        showBackdrop={true}
        closeOnBackdropClick={false}
        className={`!rounded-none ${drawerTitle.includes('Point Details') ? 'points-drawer' : 'mcp-drawer-component'} bg-[--md-sys-color-surface] !min-w-[40rem]`}
      >
        {drawerContent}
      </Drawer>
    </Box>
  );
};

export default PointsSummary;

