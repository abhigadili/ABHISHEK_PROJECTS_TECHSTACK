import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box,
  Typography
} from '@lm-org/rds';
import moment from 'moment';
import { useSidenav } from '../../../contexts/SidenavContext';
import DynamicTable from '../../../shared/layout/dynamic-table/DynamicTable';
import DynamicForm from '../../../shared/layout/dynamic-form/DynamicForm';
import DateRange from '../../../shared/layout/date-range/DateRange';
import Banner from '../../../shared/layout/banner/Banner';
import { useMemberAccount, useMember, useUiConfig, useAlert, useUtils, useAuth, useProgram } from '@/hooks';
import _ from 'lodash';

interface BCodeState {
  bCodeP1: Record<string, string>;
  bCodeP2: Record<string, string>;
}

const PurchaseHistory: React.FC = () => {
  const { id: memberId } = useParams<{ id: string }>();
  const [config, setConfig] = useState<any>(null);
  const [fetchQuery, setFetchQuery] = useState<any>({});
  const [queryOptions, setQueryOptions] = useState<any>({});
  const [recordConfig, setRecordConfig] = useState<any>({ data: [], name: '' });
  const [fromDate, setFromDate] = useState<any>(moment().subtract(30, 'days').startOf('day'));
  const [toDate, setToDate] = useState<any>(moment().endOf('day'));
  const [programChoosen, setProgramChoosen] = useState<string>('');
  const [currentFilter, setCurrentFilter] = useState<any>(null);
  const [quickFilters, setQuickFilters] = useState<any[]>([]);
  const [subTableConfig, setSubTableConfig] = useState<any[]>([]);
  const [elementData, setElementData] = useState<any[]>([]);
  const [memberHistory2, setMemberHistory2] = useState<any[]>([]);
  const [maxDays, setMaxDays] = useState<any>(null);
  const [currentPurseFilter, setCurrentPurseFilter] = useState<any>(null);
  const [quickPurseFilters, setQuickPurseFilters] = useState<any[]>([]);
  const [queryLimit, setQueryLimit] = useState<number>(501);
  const [toFetch, setToFetch] = useState<boolean>(true);
  const [showActiveMemberInfoOnly, setShowActiveMemberInfoOnly] = useState<boolean>(false);
  const [ctlGroups, setCtlGroups] = useState<any[]>([]);
  const [filterQuery, setFilterQuery] = useState<any>(null);
  const [tierPolicies, setTierPolicies] = useState<any[]>([]);
  const [formRefKey, setFormRefKey] = useState<any>('');
  const [permissions, setPermissions] = useState<any>({});
  const [showRewardPolicyDesc, setShowRewardPolicyDesc] = useState<boolean>(false);
  const [selectedInput, setSelectedInput] = useState<any>({});
  const [memberIsLinked, setMemberIsLinked] = useState<boolean>(false);
  const [showLinkedHistory, setShowLinkedHistory] = useState<boolean>(true);
  const [configurations, setConfigurations] = useState<any>({});
  const [tabName, setTabName] = useState<string>('Activity History');
  const [parentConfig, setParentConfig] = useState<string>('purchase-history');
  const [memberPurses, setMemberPurses] = useState<string[]>([]);
  const [scanSourceMap] = useState<BCodeState>({
    bCodeP1: {
      C: 'Physical Card',
      M: 'Mobile App',
      P: 'Altid /Pin Pad',
      A: 'Canada Website',
      S: 'AltId by Store Rep',
      D: 'Android Wallet',
      F: 'Facebook',
      U: 'US Website'
    },
    bCodeP2: {
      '1': 'iOS',
      '2': 'Android',
      '0': ''
    }
  });

  const { getMemberPrograms, generateProgramDetails, getUserPermissions, fetchMemberInfo } = useMemberAccount();
  const { getListViewConfig, getConfig, getRecordConfig, getChildConfig } = useUiConfig();
  const { getMemberHistory, getMemberHistoryCount, getAccrualItems, getRedemptionItems, getEarnDataLogs, getProducts, populateOffers, populateRewards, getTiers, getLocations } = useMember();
  const { populateRules, populateProgramPurses, populateRewardPolicies } = useProgram();
  const { getServerInfo } = useAuth();
  const { errorAlert, infoAlert } = useAlert();
  const { openSidenav, setSidenavContent, isOpen } = useSidenav();
  const { pointsCalculation } = useUtils();
  const { getOverlayPermissions } = useUtils();

  useEffect(() => {

    const initialize = async () => {
      const listConfig = await getListViewConfig('purchase-history');
      const configurationsValue = await getChildConfig('configurations', 'purchase-history') || {};
      const tabNameValue = configurationsValue.tabName || 'Activity History';
      setConfigurations(configurationsValue);
      setTabName(tabNameValue);
      const purchaseHistoryConfig = await getConfig('purchase-history') || {};
      setFetchQuery(purchaseHistoryConfig['fetch-query'] || {});
      setFilterQuery(purchaseHistoryConfig["filter-query"]);
      setShowActiveMemberInfoOnly(purchaseHistoryConfig['showActiveMemberInfoOnly'] || false);
      setShowRewardPolicyDesc(purchaseHistoryConfig.showRewardPolicyDesc || false);
      setQueryOptions(purchaseHistoryConfig['query-options'] || {});
      setRecordConfig(getRecordConfig('purchase-history') || { data: [], name: '' });
      setConfig(listConfig);

      let serverInfo = getServerInfo();
      setCtlGroups(serverInfo?.CTL_GROUPS);
      setQueryLimit(serverInfo && serverInfo.ACTIVITY_HISTORY_QUERY_LIMIT ?
        Number(serverInfo.ACTIVITY_HISTORY_QUERY_LIMIT) : 501);

      if (memberId) {
        await initializeConfig();
        // Get permissions for the current member
        const memberActPrefs = (await getOverlayPermissions(memberId)) || {};
        const perms = await getUserPermissions();
        const mergedPerms = { ...perms, ...memberActPrefs };
        setPermissions({
          activity: mergedPerms['Activity'] || {},
          mcpCancelTxn: mergedPerms['MCP_CancelTransaction'] || {}
        });

        await fetchMemberinfo();
      }
    };

    initialize();
  }, [memberId]);

  useEffect(() => {
    populateHistory(true, null, false);
  }, [currentFilter, fromDate, toDate, currentPurseFilter]);

  // Listen for sidenav close events to repopulate history (matching Angular behavior)
  const prevSidenavOpenRef = useRef(false);
  useEffect(() => {
    // When sidenav closes (transitions from open to closed), repopulate history if tabName was 'Activity'
    if (prevSidenavOpenRef.current && !isOpen && currentFilter && memberId) {
      // Repopulate history when sidenav closes (Angular checks for tabName === 'Activity')
      // Add a delay to ensure server has processed any form submissions
      setTimeout(() => {
        populateHistory();
      }, 1000);
    }
    prevSidenavOpenRef.current = isOpen;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const initializeConfig = async () => {
    const listConfig = await getListViewConfig('purchase-history');
    const purchaseHistoryConfig = await getConfig('purchase-history') || {};
    setFetchQuery(purchaseHistoryConfig['fetch-query'] || {});
    setFilterQuery(purchaseHistoryConfig["filter-query"]);
    setShowActiveMemberInfoOnly(purchaseHistoryConfig['showActiveMemberInfoOnly'] || false);
    setQueryOptions(purchaseHistoryConfig['query-options'] || {});
    setRecordConfig(getRecordConfig('purchase-history') || { data: [], name: '' });
    const member = await fetchMemberInfo(memberId!);
    let purses = member.purses.map((x: any) => x.name);
    
    // Check showPurseBalances flag in recordConfig
    const currentRecordConfig = getRecordConfig('purchase-history') || { data: [], name: '' };
    if (currentRecordConfig.showPurseBalances) {
      // Remove existing fields which start with +/-
      currentRecordConfig.data = currentRecordConfig.data.filter((x: any) => !x.label || !x.label.startsWith('+/-'));

      // Push all the purses from 'purses' field as objects
      purses.forEach((purse: string) => {
        currentRecordConfig.data.push({
          field: purse,
          label: `+/- ${purse}`,
          type: 'number',
          default: '-',
          hasNegativeCheck: true
        });
      });

      // Store purses for later use in pointsCalculation
      setMemberPurses(purses);
    }
    
    if (listConfig.addPursesBasedOnDivisions) {
      currentRecordConfig.data = currentRecordConfig.data.filter((x: any) => !x.label.startsWith('+/-'));
      purses.forEach((purse: string) => {
        currentRecordConfig.data.push({
          field: purse,
          label: `+/- ${purse}`,
          type: 'number',
          default: '-',
          hasNegativeCheck: true
        });
      });
    }
    if (listConfig.showQuickPurseFilters && listConfig.quickPurseFilterNames
        && listConfig.quickPurseFilterNames.length) {
      const purseFilters = listConfig.quickPurseFilterNames.map((p: any) =>
        typeof p === 'string' ? { name: p, active: false } : {...p, active: false}
      );
      setQuickPurseFilters(purseFilters);
      const currentPurse = purseFilters
        .find((p: any) => p.name === listConfig.currentPurseFilterName);
      if (!currentPurse) {
        const firstPurse = purseFilters[0];
        if (firstPurse) {
          firstPurse.active = true;
          setCurrentPurseFilter(firstPurse);
        }
      } else {
        currentPurse.active = true;
        setCurrentPurseFilter(currentPurse);
      }
    }
    setRecordConfig(currentRecordConfig);
  };

  const fetchMemberinfo = async (): Promise<any> => {
    let programs = getMemberPrograms();
    if (!programs.length) {
      const programDtls = await generateProgramDetails(memberId!);
      programs = getMemberPrograms();
      programs = (programs.length ? programs : programDtls?.programs) || [];
    }
    setQuickFilters(programs);

    programs = programs.map((e: any) => ({ ...e, currentPage: 'purchaseHistory' }));
    let activeFilter: any = programs.find((e: any) => e.active);
    if (activeFilter) {
      setCurrentFilter(activeFilter);
    }
  };

  const applyProgramFilter = (filter: any, currentFilters: any, purseFilter?: any) => {
    if (config && config.showQuickPurseFilters && purseFilter) {
      const updatedFilters = quickPurseFilters.map((p: any) => {
        p.active = false;
        return p;
      });
      purseFilter.active = true;
      setCurrentPurseFilter(purseFilter);
      setQuickPurseFilters(updatedFilters);
    } else {
      setCurrentFilter(JSON.parse(JSON.stringify(filter)));
    }
  };

  const populateHistory = async (fetch = true, dateFilter: any = null, needSetActiveFilter: boolean = true) => {
    if (!currentFilter) return;

    let filter = currentFilter;
    let currentPurse = currentPurseFilter;
    setProgramChoosen(filter.programName);
    let memberIds: string[] = [];
    if (Array.isArray(filter.memberIds[0])) {
      filter.memberIds.forEach((ele: string[]) => {
        memberIds = memberIds.concat(ele);
      });
    }
    memberIds = Array.from(new Set(memberIds));
    setMemberIsLinked(memberIds.length > 1);

    if (config && config.fetchTierPolicies) {
      let query = JSON.stringify({
        program: { $in: filter.programIds },
        primary: true
      });
      const tierPoliciesResult = await getTiers({ query });
      setTierPolicies(tierPoliciesResult);
    }

    let params: any = {
      sort: JSON.stringify(queryOptions.sort || {}),
      select: queryOptions.select,
      query: JSON.stringify(Object.assign({
        memberID: showActiveMemberInfoOnly ? memberId : { $in: memberIds },
        program: { $in: filter.programIds },
        date: {
          $gte: moment(dateFilter && dateFilter.fromDate || fromDate).startOf('day').toISOString(),
          $lte: moment(dateFilter && dateFilter.toDate || toDate).endOf('day').toISOString()
        }
      }, fetchQuery))
    };

    if (!dateFilter || !dateFilter.fromDate) {
      params['limit'] = queryLimit;
    }

    let memberHistory: any[] = [];
    if (fetch === false) {
      memberHistory = memberHistory2;
    } else {
      try {
        memberHistory = await getMemberHistory(params);
        if (filterQuery) {
          memberHistory = memberHistory.filter((activity: any) => {
            try {
              // eslint-disable-next-line no-eval
              return eval(filterQuery);
            } catch {
              return true;
            }
          });
        }

        // Check for coupon codes that need descriptions (from Angular version)
        if (showRewardPolicyDesc) {
          // Get unique coupon codes
          const couponCodes = _.uniq(memberHistory.map((hist: any) => hist.couponCode).filter(Boolean));

          if (couponCodes.length > 0) {
            // Get reward policy descriptions
            const params = {
              query: JSON.stringify({
                name: { $in: couponCodes }
              }),
              program: { $in: filter.programIds },
              select: 'name,desc'
            };
            const rewardPolicies = await populateRewardPolicies(params);

            // Create a map of coupon codes to descriptions
            const rpMap = rewardPolicies.reduce((acc: Record<string, string>, pol: any) => {
              acc[pol.name] = pol.desc;
              return acc;
            }, {});

            // Update history items with descriptions
            memberHistory = memberHistory.map(history => {
              if (['Redemption', 'Use Coupon'].includes(history.type) && rpMap[history.couponCode]) {
                return {
                  ...history,
                  couponCode: rpMap[history.couponCode]
                };
              }
              return history;
            });
          }
        }

      } catch (err: any) {
        err.errorMessage = err.errorMessage || 'Unable to fetch member activity histories';
        errorAlert(err.errorMessage);
        memberHistory = [];
      }
    }

    if (memberHistory.length === queryLimit) {
      try {
        let historyCount = await getMemberHistoryCount(params);
        memberHistory.pop();
        infoAlert(`Warning: ${queryLimit - 1} of ${historyCount.count} records shown. Choose a shorter date range to see desired records.`);
      } catch (err) {
        // Ignore count error
      }
    }

    memberHistory = memberHistory.map((history: any) => {
      history = pointsCalculation(history, config, currentPurse, memberPurses);
      if (config && config.tierChangeIconHandler && typeof getTierChangeIcon === 'function') {
        const tierResp = getTierChangeIcon(history);
        if (tierResp) {
          history.tierChangeIcon = tierResp.class;
          history.tierChangeTitle = tierResp.title;
        }
      }
      if (showRewardPolicyDesc && ['Redemption', 'Use Coupon'].includes(history.type) && history.couponCode) {
        // This will be handled by the reward policy map logic above
      }
      return history;
    });

    if (dateFilter && dateFilter.fromDate) {
      return memberHistory.map((history: any) => {
        if (history.ext) {
          return {
            ...history,
            scanSource: getScanSource(history.ext),
          };
        }
        return history;
      });
    }

    setMemberHistory2(memberHistory);
    updatePurchaseHistoryTable(showLinkedHistory ? memberHistory : memberHistory.filter((his: any) => {
      return his.memberID === memberId;
    }) || []);
    if (needSetActiveFilter) {
      setCurrentFilter(JSON.parse(JSON.stringify(filter)));
    }
    setToFetch(fetch);
  };

  const updatePurchaseHistoryTable = (data: any[]) => {
    // Debug: Log first item to see data structure
    if (data && data.length > 0) {
      console.log('Purchase History Data Sample:', {
        locationId: data[0].locationId,
        location: data[0].location,
        result: data[0].result,
        'result.data.points': data[0].result?.data?.points,
        'result.data.totalPointsAfter': data[0].result?.data?.totalPointsAfter,
        fullItem: data[0]
      });
    }

    const updated = data.map((history: any) => {
      const cleanHistory: any = { ...history };

      // Add scanSource if ext exists (matching Angular behavior)
      if (cleanHistory.ext) {
        cleanHistory.scanSource = getScanSource(cleanHistory.ext);

        // Clean ext object → convert nested objects to JSON
        Object.keys(cleanHistory.ext).forEach(key => {
          if (typeof cleanHistory.ext[key] === 'object') {
            cleanHistory.ext[key] = JSON.stringify(cleanHistory.ext[key]);
          }
        });
      }

      // Clean purses objects
      if (Array.isArray(cleanHistory.purses)) {
        cleanHistory.purses = cleanHistory.purses.map((p: any) =>
          typeof p === 'object' ? JSON.stringify(p) : p
        );
      }


      // Clean product objects
      if (typeof cleanHistory.product === 'object') {
        cleanHistory.product = JSON.stringify(cleanHistory.product);
      }

      return cleanHistory;
    });

    setElementData(updated);

  };

  const getDiscountItems = async (lineItem: any) => {
    // Find the transaction containing this line item
    const transaction = memberHistory2.find((t: any) =>
      t.lineItems?.some((item: any) => item._id === lineItem._id)
    );
    if (!transaction || !transaction.lineItems) return [];

    // Return discount items targeting this line item
    const discountItems = transaction.lineItems
      .filter((item: any) =>
        item.type === 'Discount' &&
        item.targetedItems?.includes(lineItem.lineNo)
      )
      .map((item: any) => {
        // Ensure we're not passing complex objects directly
        // Convert any complex objects to strings to avoid React rendering errors
        return {
          ...item,
          currencyCode: transaction.currencyCode,
          // Convert any potential object values to strings
          product: item.product ? (typeof item.product === 'object' ?
            JSON.stringify(item.product) : item.product) : undefined
        };
      });

    return discountItems;
  };

  const getScanSource = (ext: Record<string, string>) => {
    let sourceName;
    if (scanSourceMap.bCodeP1[ext.barcodeParmsOne] && scanSourceMap.bCodeP2[ext.barcodeParmsTwo]) {
      sourceName = scanSourceMap.bCodeP1[ext.barcodeParmsOne] + '-' + scanSourceMap.bCodeP2[ext.barcodeParmsTwo];
    } else if (scanSourceMap.bCodeP1[ext.barcodeParmsOne]) {
      sourceName = scanSourceMap.bCodeP1[ext.barcodeParmsOne];
    } else if (scanSourceMap.bCodeP2[ext.barcodeParmsTwo]) {
      sourceName = scanSourceMap.bCodeP2[ext.barcodeParmsTwo];
    }
    return sourceName;
  };

  const getTierChangeIcon = (act: any): { class: string, title: string } | null => {
    if (act?.result?.data?.tiers?.length) {
      let result: any = {};
      act.result.data.tiers.forEach((tier: any) => {
        if (tier.prevTier && tier.newTier) {
          if (tier.prevLevelNo < tier.newLevelNo) {
            result.class = 'mdi mdi-account-arrow-up mdi-20px';
            result.title = (result.title ? result.title + ', ' : '') + `${tier.name} Tier upgraded to ${tier.newTier}`;
          } else {
            result.class = 'mdi mdi-account-arrow-down mdi-20px';
            result.title = (result.title ? result.title + ', ' : '') + `${tier.name} Tier downgraded to ${tier.newTier}`;
          }
        }
      });
      return result;
    }
    if (act && act.result && act.result.data && act.result.data.prevTier && act.result.data.newTier &&
      tierPolicies && tierPolicies.length) {
        const levels = (tierPolicies.find((x: any) => x.program === act.program && x.primary) || {}).levels || [];
        let prevLevel: any;
        let newLevel: any;
        levels.forEach((level: any) => {
          if (level.name === act.result.data.prevTier) {
            prevLevel = level;
          }
          if (level.name === act.result.data.newTier) {
            newLevel = level;
          }
        });
        if (prevLevel && newLevel) {
          if (prevLevel.number === newLevel.number) {
            return { class: '', title: '' };
          }
          if (prevLevel.number < newLevel.number) {
            return { class: 'mdi mdi-account-arrow-up mdi-20px', title: 'Tier upgraded to ' + newLevel.name };
          }
          if (newLevel.number < prevLevel.number) {
            return { class: 'mdi mdi-account-arrow-down mdi-20px', title: 'Tier downgraded to ' + newLevel.name };
          }
        }
    }
    return null;
  };

  const toggleHistory = () => {
    setElementData(showLinkedHistory ? memberHistory2 : memberHistory2.filter((hist: any) => hist.memberID === memberId));
  };

  const loadLineItems = async (element: any, configItems?: any) => {
    let selected = memberHistory2.find((his: any) => {
      return his._id === (typeof element === 'string' ? element : element._id);
    });
    if (!selected) {
      return [];
    }
    let lineitems = selected.lineItems || [];
    if (lineitems && lineitems.length) {
      var productIds: string[] = [];
      let populateMap = {
        rewardPolicyIds: [] as string[],
        offerCodes: [] as string[],
        rewardCodes: [] as string[]
      };
      lineitems.forEach((lineItem: any) => {
        if ((!lineItem.product || !lineItem.product.desc) && lineItem.productId) {
          productIds.push(lineItem.productId);
        }
        if (configItems && configItems.populateDiscPolicy) {
          if (configItems.populateDiscPolicy === 'discountId') {
            if (lineItem.ext && lineItem.ext.promoType === 'G') {
              populateMap.rewardPolicyIds.push(lineItem.ext[configItems.populateDiscPolicy]);
            } else if (lineItem.ext && lineItem.ext.promoType === 'O') {
              populateMap.offerCodes.push(lineItem.ext[configItems.populateDiscPolicy]);
            } else if (lineItem.ext && lineItem.ext.promoType === 'R') {
              populateMap.rewardCodes.push(lineItem.ext[configItems.populateDiscPolicy]);
            }
          }
        }
      });

      var productsIdsMap: Record<string, any> = {};
      var products: any[] = [];
      if (productIds && productIds.length) {
      let params = {
        query: JSON.stringify({
          _id: { $in: productIds },
        }),
        select: "name,desc,ext"
      };
      products = await getProducts(params);
      }
      products.forEach(function (product: any) {
        productsIdsMap[product._id] = product;
      });

      let policyMap = await assignPolicies(populateMap);

      // Create new line items instead of modifying existing ones to ensure we only have primitive values
      return lineitems.map((lineItem: any) => {
        // Create safe versions of complex objects
        let safeProduct;
        if ((!lineItem.product || !lineItem.product.desc) && lineItem.productId) {
          const rawProduct = productsIdsMap[lineItem.productId];
          safeProduct = rawProduct ? {
            name: rawProduct.name || '',
            desc: rawProduct.desc || ''
          } : undefined;
        } else if (lineItem.product) {
          safeProduct = typeof lineItem.product === 'object' ? {
            name: lineItem.product.name || '',
            desc: lineItem.product.desc || ''
          } : lineItem.product;
        }

        let safeExt: any = {};
        if (lineItem.ext) {
          // Copy primitive values only
          Object.keys(lineItem.ext).forEach(key => {
            if (typeof lineItem.ext[key] !== 'object' || lineItem.ext[key] === null) {
              safeExt[key] = lineItem.ext[key];
            } else {
              safeExt[key] = JSON.stringify(lineItem.ext[key]);
            }
          });
        }

        let safePolicy;
        if (configItems && configItems.populateDiscPolicy && configItems.populateDiscPolicy === 'discountId') {
          if (lineItem.ext && lineItem.ext.promoType === 'G') {
            const rawPolicy = policyMap.rPolicies[lineItem.ext[configItems.populateDiscPolicy]];
            safePolicy = rawPolicy ? {
              name: rawPolicy.name || '',
              desc: rawPolicy.desc || ''
            } : undefined;
          } else if (lineItem.ext && lineItem.ext.promoType === 'O') {
            const rawPolicy = policyMap.offers[lineItem.ext[configItems.populateDiscPolicy]]?.policyId;
            safePolicy = rawPolicy ? {
              name: rawPolicy.name || '',
              desc: rawPolicy.desc || ''
            } : undefined;
          } else if (lineItem.ext && lineItem.ext.promoType === 'R') {
            const rawPolicy = policyMap.rewards[lineItem.ext[configItems.populateDiscPolicy]]?.policyId;
            safePolicy = rawPolicy ? {
              name: rawPolicy.name || '',
              desc: rawPolicy.desc || ''
            } : undefined;
          }
        }

        // Return safe-to-render object with primitive values
        return {
          ...lineItem,
          currencyCode: selected.currencyCode,
          product: safeProduct,
          ext: safeExt,
          policy: safePolicy
        };
      });
    }
    return lineitems;
  };

  const assignPolicies = async (populateMap: any) => {
    let policyMap = {
      rPolicies: {} as Record<string, any>,
      rewards: {} as Record<string, any>,
      offers: {} as Record<string, any>
    };
    if (populateMap.rewardPolicyIds && populateMap.rewardPolicyIds.length) {
      let params = {
        query: JSON.stringify({
          _id: {
            $in: populateMap.rewardPolicyIds
          }
        }),
        select: 'name,desc'
      };
      let rewardPolicies = await populateRewardPolicies(params);
      rewardPolicies.forEach((policy: any) => {
        policyMap.rPolicies[policy._id] = policy;
      });
    }
    if (populateMap.offerCodes && populateMap.offerCodes.length) {
      let params = {
        query: JSON.stringify({
          code: {
            $in: populateMap.offerCodes
          }
        }),
        populate: 'policyId',
        select: 'policyId.name,policyId.desc'
      };
      let offers = await populateOffers(params);
      offers.forEach((offer: any) => {
        policyMap.offers[offer.code] = offer;
      });
    }
    if (populateMap.rewardCodes && populateMap.rewardCodes.length) {
      let params = {
        query: JSON.stringify({
          code: {
            $in: populateMap.rewardCodes
          }
        }),
        populate: 'policyId',
        select: 'policyId.name,policyId.desc'
      };
      let rewards = await populateRewards(params);
      rewards.forEach((reward: any) => {
        policyMap.rewards[reward.code] = reward;
      });
    }
    return policyMap;
  };

  const getTenderItems = async (element: any) => {
    let selected = memberHistory2.find((his: any) => {
      return his._id === (typeof element === 'string' ? element : element._id);
    });
    if (!selected) {
      return [];
    }
    let tenderItems = selected.tenderItems || [];
    return tenderItems.map((tenderItem: any) => {
      // Create a new object with safe properties to avoid direct object rendering
      const safeExtObject: any = {};
      if (tenderItem.ext) {
        // Copy primitive values only
        Object.keys(tenderItem.ext).forEach(key => {
          if (typeof tenderItem.ext[key] !== 'object' || tenderItem.ext[key] === null) {
            safeExtObject[key] = tenderItem.ext[key];
          } else {
            safeExtObject[key] = JSON.stringify(tenderItem.ext[key]);
          }
        });
        // Add the isLoyaltyDiscount property
        safeExtObject['isLoyaltyDiscount'] = tenderItem.ext?.loyaltyRewardID ? 'Yes' : 'No';
      }

      return {
        ...tenderItem,
        currencyCode: selected.currencyCode,
        ext: safeExtObject,
        // Ensure any other potential object values are converted to strings
        product: tenderItem.product ? (typeof tenderItem.product === 'object' ?
          JSON.stringify(tenderItem.product) : tenderItem.product) : undefined
      };
    });
  };

  // Helper method to extract rule and policy IDs from activity data
  const extractIds = (data: any[]) => {
    const ruleIds: string[] = [];
    const pursePolicyIds: string[] = [];
    data.forEach((item: any) => {
      if (item.rule) ruleIds.push(item.rule);
      if (item.pursePolicy) pursePolicyIds.push(item.pursePolicy);
    });
    return { ruleIds, pursePolicyIds };
  };

  // Helper method to fetch rules and policies based on extracted IDs
  const fetchRulesAndPolicies = async (ruleIds: string[], pursePolicyIds: string[]) => {
    let ruleMap: any = {};
    let pursePolicyMap: any = {};

    if (ruleIds.length > 0 || pursePolicyIds.length > 0) {
      const ruleParams = {
        query: JSON.stringify({ _id: { $in: ruleIds } }),
        select: 'desc,ext'
      };
      const pursePolicyParams = {
        query: JSON.stringify({ _id: { $in: pursePolicyIds } }),
        select: 'name,ext'
      };

      try {
        const [rules, pursePolicies] = await Promise.all([
          ruleIds.length > 0 ? populateRules(ruleParams) : Promise.resolve([]),
          pursePolicyIds.length > 0 ? populateProgramPurses(pursePolicyParams) : Promise.resolve([])
        ]);

        rules.forEach((rule: any) => ruleMap[rule._id] = rule);
        pursePolicies.forEach((policy: any) => {
          pursePolicyMap[policy._id] = policy;
        });
      } catch (error: any) {
        throw new Error(`Failed to fetch rules and policies: ${error.message}`);
      }
    }

    return { ruleMap, pursePolicyMap };
  };

  // Helper method to process activity data (earn or burn)
  const processActivityData = (data: any[], ruleMap: any, pursePolicyMap: any, dataType: string) => {
    if (!data.length) return [];

    return data.map((item: any) => {
      const ruleId = item.rule as string;
      const processedItem = { ...item };

      processedItem.rule = ruleMap[ruleId]?.desc;

      const pursePolicy = pursePolicyMap[item.pursePolicy as string];
      if (pursePolicy?.ext?.hideInMCP) {
        return null;
      }

      processedItem.pursePolicy = pursePolicy?.name;
      processedItem.pointCategory = ruleMap[ruleId]?.ext?.pointCategory;
      processedItem.dataType = dataType;

      return processedItem;
    }).filter((item: any) => item !== null);
  };

  const showAccruals = async (act: any, cfg?: any) => {
    try {
      const activityId = act._id || act;
      if (!activityId) {
        throw new Error('Activity ID is required but not found');
      }

      const params = {
        query: JSON.stringify({activity: activityId})
      };

      // Fetch earn data
      const earnData = await getAccrualItems(params);

      // Extract IDs and fetch rules/policies
      const { ruleIds, pursePolicyIds } = extractIds(earnData || []);
      const { ruleMap, pursePolicyMap } = await fetchRulesAndPolicies(ruleIds, pursePolicyIds);

      // Process and return earn data
      return processActivityData(earnData || [], ruleMap, pursePolicyMap, 'Earn');

    } catch (error: any) {
      const errorMessage = error.message || 'Unable to load earn details';
      errorAlert(`Unable to load earn details: ${errorMessage}`);
      return [];
    }
  };

  const showRedemptions = async (act: any, cfg?: any) => {
    try {
      const activityId = act._id || act;
      if (!activityId) {
        throw new Error('Activity ID is required but not found');
      }

      const params = {
        query: JSON.stringify({activity: activityId})
      };

      // Fetch burn data
      const burnData = await getRedemptionItems(params);

      // Extract IDs and fetch rules/policies
      const { ruleIds, pursePolicyIds } = extractIds(burnData || []);
      const { ruleMap, pursePolicyMap } = await fetchRulesAndPolicies(ruleIds, pursePolicyIds);

      // Process and return burn data
      return processActivityData(burnData || [], ruleMap, pursePolicyMap, 'Burn');

    } catch (error: any) {
      const errorMessage = error.message || 'Unable to load burn details';
      errorAlert(`Unable to load burn details: ${errorMessage}`);
      return [];
    }
  };

  const populateESLogs = async (data: any) => {
    let tempData = await getEarnDataLogs(data);
    let result: any[] = [];
    let insertedAccruals: string[] = [];
    tempData.forEach((d: any) => {
      if (!insertedAccruals.includes(d.AccrualId.toString())) {
        // Create a safe copy with only primitive values
        const safeLog: any = {};

        // Copy all primitive values and convert objects to strings
        Object.keys(d).forEach(key => {
          if (typeof d[key] !== 'object' || d[key] === null) {
            safeLog[key] = d[key];
          } else {
            safeLog[key] = JSON.stringify(d[key]);
          }
        });

        // Add vesting status
        if (d.EarnDate && d.EscrowDate && moment(d.EarnDate).isBefore(moment(d.EscrowDate))) {
          safeLog['vesting'] = 'Pending';
        } else {
          safeLog['vesting'] = 'Immediate';
        }

        insertedAccruals.push(d.AccrualId.toString());
        result.push(safeLog);
      }
    });
    return result;
  };

  const showEarningYear = (data: any, configYear: any) => {
    let postingYear = data.createdAt;
    if (data && data.result && data.result.data && data.result.data.tcPeriodPurse) {
      let tcPeriodPurse = data.result.data.tcPeriodPurse;
      let splits = tcPeriodPurse.split(' ');
      let earningYear = splits.find((year: string) => !isNaN(parseInt(year)) && year.length === 4) || configYear.defaultEarningYear;
      if (earningYear) {
        return earningYear;
      }
    }
    postingYear = new Date(postingYear).getFullYear();
    return postingYear;
  };

  const canShowLineItems = (cfg: any, data: any) => {
    return !!((data.find((x: any) => x.name === 'lineItems') || {}).value || []).length;
  };

  const canShowPurseDetails = (data: any, type: 'any' | 'earn' | 'burn') => {
    let purses = ((data.find((x: any) => x.name === 'purses') || {}).value || []);
    if (purses && purses.length) {
      for (let purse of purses) {
        const isEarn = purse.new > purse.prev;
        const isBurn = purse.prev > purse.new;

        if (type === 'earn' && isEarn) {
          return true;
        } else if (type === 'burn' && isBurn) {
          return true;
        } else if (type === 'any' && (isEarn || isBurn)) {
          return true;
        }
      }
    }
    return false;
  };

  const canShowEarnDetails = (cfg: any, data: any) => {
    if (canShowPurseDetails(data, 'earn')) {
      return true;
    }
    const extObj = (data.find((x: any) => x.name === 'ext') || {}).value || {};
    if(!extObj || !extObj.earnType) return false;
    return true;
  };

  const canShowBurnDetails = (cfg: any, data: any) => {
    // Check if pointsRedeemed field exists and value > 0
    const pointsRedeemedField = data.find((x: any) => x.name === 'Points Redeemed');
    if (!pointsRedeemedField) return false;
    const value = pointsRedeemedField.originalValue;
    return !!(value && Number(value) > 0);
  };

  const canShowEarnOrBurnDetails = (cfg: any, data: any) => {
    return canShowPurseDetails(data, 'any');
  };

  const canShowTenderItems = (cfg: any, data: any) => {
    return !!((data.find((x: any) => x.name === 'tenderItems') || {}).value || []).length;
  };

  const cancelActivityHandler = (data: any, action: any) => {
    setSelectedInput(data);
    setFormRefKey(action.ref);
    setSidenavContent(
      <DynamicForm
        refKey={action.ref}
        record={data}
        handlers={handlers}
        memberId={memberId}
      />
    );
    openSidenav();
  };

  const populateData = (data: any) => {
    setFromDate(data.fromDate);
    setToDate(data.toDate);
    populateHistory();
  };

  const updateData = () => {
    updatePurchaseHistoryTable([]);
  };

  const handlers = {
    fetchData: loadLineItems,
    applyProgramFilter,
    populateHistory,
    populateESLogs,
    getTenderItems,
    showEarningYear,
    showAccruals,
    showRedemptions,
    cancelActivity: cancelActivityHandler,
    canShowLineItems,
    canShowTenderItems,
    canShowEarnDetails,
    canShowBurnDetails,
    canShowEarnOrBurnDetails,
    getTierChangeIcon,
    getDiscountItems
  };

  return (
    <Box>
      <Banner memberId={memberId} name="activity-history" />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: '17px' }}>
        <Typography variant="title-large" as="h3" className="host-large-title">{(config && config.label) || tabName}</Typography>
        <Box sx={{ mr: 2 }}>
          <DateRange
            onPopulateData={populateData}
            onUpdateTable={updateData}
            name="purchase-history"
          />
        </Box>
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {config && (
          <DynamicTable
            rows={elementData}
            handlers={handlers}
            config={config}
            recordConfig={recordConfig}
            quickFilters={quickFilters}
            currentFilters={currentFilter}
            quickPurseFilters={quickPurseFilters}
            currentPurseFilter={currentPurseFilter}
            currentProgram={programChoosen}
            toFetch={toFetch}
            customCSVDownload={{ fetchFrom: 'populateHistory', fromDate, toDate }}
            permissions={permissions}
            parentConfig={parentConfig}
          />
        )}
      </Box>
    </Box>
  );
};

export default PurchaseHistory;

