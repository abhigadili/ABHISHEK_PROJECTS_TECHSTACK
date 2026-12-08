import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box,
  Typography,
  Button
} from '@lm-org/rds';
import { Sync as SyncIcon, SwapVerticalCircle as SwapIcon } from '@mui/icons-material';
import moment from 'moment';
import { useSidenav } from '../../../contexts/SidenavContext';
import DynamicTable from '../../../shared/layout/dynamic-table/DynamicTable';
import DynamicForm from '../../../shared/layout/dynamic-form/DynamicForm';
import DialogBox from '../../../shared/layout/dialog-box/DialogBox';
import Banner from '../../../shared/layout/banner/Banner';
import { useMemberAccount, useMember, useUiConfig, useAlert, useUtils, useAuth } from '@/hooks';

const TierHistory: React.FC = () => {
  const { id: memberId } = useParams<{ id: string }>();
  const [config, setConfig] = useState<any>(null);
  const [fetchQuery, setFetchQuery] = useState<any>({});
  const [queryOptions, setQueryOptions] = useState<any>({});
  const [recordConfig, setRecordConfig] = useState<any>({ data: [], name: '' });
  const [permissions, setPermissions] = useState<any>({});
  const [quickFilters, setQuickFilters] = useState<any[]>([]);
  const [currentFilter, setCurrentFilter] = useState<any>(null);
  const [programChoosen, setProgramChoosen] = useState<any>('');
  const [elementData, setElementData] = useState<any[]>([]);
  const [formRefKey, setFormRefKey] = useState<string>('');
  const [tierHistoryConfig, setTierHistoryConfig] = useState<any>({});
  const [memberInfo, setMemberInfo] = useState<any>(null);
  const [tierLevel, setTierLevel] = useState<any>(null);
  const [expirationDate, setExpirationDate] = useState<any>(null);
  const [validTier, setValidTier] = useState<boolean>(true);
  const [adjustExpConfig, setAdjustExpConfig] = useState<any>({});
  const [confirmDialogOpen, setConfirmDialogOpen] = useState<boolean>(false);
  const [currentTierFilter, setCurrentTierFilter] = useState<any>(null);
  const [quickTierFilters, setQuickTierFilters] = useState<any[]>([]);
  const [tierPolicyMap, setTierPolicyMap] = useState<any>({});
  const [parentConfig, setParentConfig] = useState<string>('tier-history');
  const [isSyncPatronEnabled, setIsSyncPatronEnabled] = useState<boolean>(false);
  const [configKeys, setConfigKeys] = useState<string[]>([]);
  const [tabName, setTabName] = useState<string>('Tier History');
  const [configurations, setConfigurations] = useState<any>({});

  // Using a ref to track if we're currently populating history to prevent infinite loops
  const isPopulatingHistory = useRef(false);

  const { getMemberPrograms, generateProgramDetails, getUserPermissions, fetchMemberInfo, getActiveMemberInfo } = useMemberAccount();
  const { getListViewConfig, getConfig, getRecordConfig, getActivityTemplate, getChildConfig, getConfigKeys, importConfig } = useUiConfig();
  const { fetchTierNameEnums, getTierDisplayName } = useUtils();
  const { populateTiers, getTierHistoryLogs, getMemberHistory, memberActivity } = useMember();
  const { getUser } = useAuth();
  const { errorAlert, successAlert } = useAlert();
  const { openSidenav, setSidenavContent } = useSidenav();
  const { getOverlayPermissions } = useUtils();

  // Initialize data
  useEffect(() => {
    const initialize = async () => {
      const listConfig = await getListViewConfig('tier-history');
      const tierHistoryConfigValue = await getConfig('tier-history') || {};
      const configurationsValue = await getChildConfig('configurations', 'tier-history') || {};
      const tabNameValue = configurationsValue.tabName || 'Tier History';
      setConfigurations(configurationsValue);
      setTabName(tabNameValue);
      const adjustExpConfigValue = await getChildConfig('tier-history', 'adjust-expiration') || {};
      const recordConfigValue = getRecordConfig('tier-history') || { data: [], name: '' };

      setConfig(listConfig);
      setTierHistoryConfig(tierHistoryConfigValue);
      setRecordConfig(recordConfigValue);
      setQueryOptions(tierHistoryConfigValue['query-options'] || {});
      setAdjustExpConfig(adjustExpConfigValue);
      setIsSyncPatronEnabled(tierHistoryConfigValue.childConfig === 'tier-sync');

      await importConfig();
      const keys = getConfigKeys();
      setConfigKeys(Array.isArray(keys) ? keys : []);

      if (memberId) {
        const memberInfoData: any = await fetchMemberInfo(memberId);
        setMemberInfo(memberInfoData);

        await fetchTierNameEnums(memberInfoData?.program?.enrollSettings?.translateTierNames);

        updateTierInfo(memberInfoData, adjustExpConfigValue);

        const memberActPrefs = (await getOverlayPermissions(memberId)) || {};
        const perms = await getUserPermissions();
        const mergedPerms = { ...perms, ...memberActPrefs };

        setPermissions({
          tierAdjustment: mergedPerms['MCP_ACT_Tier_Adjustment'] || {},
          activity: mergedPerms['Activity'] || {},
          adjustTierExpiration: mergedPerms['MCP_ACT_Adjust_Tier_Expiration'] || {}
        });

        await fetchMemberinfo();
      }
    };
    initialize();
  }, [memberId]);

  useEffect(() => {
    return () => {
      sessionStorage.removeItem('tierFilter');
    };
  }, []);

  // Update history when filter or config changes
  useEffect(() => {
    if (currentFilter && config && !isPopulatingHistory.current) {
      populateHistory();
    }
  }, [currentFilter, config]);

  // Helper function to update tier info
  const updateTierInfo = (memberInfoData: any, configData: any) => {
    if (memberInfoData && memberInfoData.tiers && memberInfoData.tiers[0]) {
      const currentTierLevel = memberInfoData.tiers[0].level.name;
      const currentExpirationDate = memberInfoData.tiers[0].requalsOn;

      setTierLevel(currentTierLevel);
      setExpirationDate(currentExpirationDate);

      const tierLevelMap = configData.tierLevelMap || {};
      const isInvalidTier = (currentTierLevel in tierLevelMap) ||
        (currentExpirationDate && new Date(currentExpirationDate).getFullYear() >= 2999);

      setValidTier(!isInvalidTier);
    }
  };

  const getMemberDetails = async (): Promise<any> => {
    const memberInfoData = await fetchMemberInfo(memberId!);
    setMemberInfo(memberInfoData);
    updateTierInfo(memberInfoData, adjustExpConfig);
    return memberInfoData;
  };

  const setMinAndMaxDateForLockDate = async () => {
    const memberInfoData = await getMemberDetails();
    const lockDateField = adjustExpConfig.form && adjustExpConfig.form.find((field: any) => field.setMinMaxDate === true);

    if (lockDateField && memberInfoData && memberInfoData.tiers && memberInfoData.tiers[0].requalsOn) {
      let requalsDate = moment(memberInfoData.tiers[0].requalsOn.replace('Z', '')).utc(true);

      if (lockDateField.minDays) {
        const minDate = requalsDate.add(1, 'millisecond').toDate();
        lockDateField.minDateValue = minDate;
      }

      if (lockDateField.maxYears) {
        const maxDate = requalsDate.add(lockDateField.maxYears, 'year').subtract(1, 'day').toDate();
        lockDateField.maxDateValue = maxDate;
      }
    }
  };

  const initializeConfig = async () => {
    const listConfig = await getListViewConfig('tier-history');
    const tierHistoryConfigValue = await getConfig('tier-history') || {};
    setTierHistoryConfig(tierHistoryConfigValue);
    const recordConfigValue = getRecordConfig('tier-history') || { data: [], name: '' };
    setRecordConfig(recordConfigValue);
    setQueryOptions(tierHistoryConfigValue['query-options'] || {});
    const adjustExpConfigValue = await getChildConfig('tier-history', 'adjust-expiration') || {};
    setAdjustExpConfig(adjustExpConfigValue);
    setIsSyncPatronEnabled(tierHistoryConfigValue.childConfig === 'tier-sync');
    
    // filter tier filters based on member tiers and config
    if (memberInfo && memberInfo.tiers) {
      let memberTiers = memberInfo.tiers.map((x: any) => x.name);
      if (listConfig.showQuickTierFilters && listConfig.quickTierFilterNames
        && listConfig.quickTierFilterNames.length) {
        setCurrentTierFilter({});
        setQuickTierFilters([]);
        const tierFilters = listConfig.quickTierFilterNames.filter((p: string) => memberTiers.includes(p)).map((p: string) => {
          return { name: p, active: false };
        });
        setQuickTierFilters(tierFilters);
        if (tierFilters.length) {
          let tierFilter = sessionStorage.getItem('tierFilter');
          const currentTier = tierFilters
            .find((p: any) => p.name === (tierFilter || listConfig.currentTierFilterName));
          if (!currentTier) {
            const firstTier = tierFilters[0];
            if (firstTier) {
              firstTier.active = true;
              setCurrentTierFilter(firstTier);
            }
          } else {
            currentTier.active = true;
            setCurrentTierFilter(currentTier);
          }
        }
      }
    }
    
    const tierLevelMap = adjustExpConfigValue.tierLevelMap || {};
    if (memberInfo && memberInfo.tiers && memberInfo.tiers[0]) {
      const currentTierLevel = memberInfo.tiers[0].level?.name;
      const currentExpirationDate = memberInfo.tiers[0].requalsOn;
      if ((currentTierLevel && tierLevelMap && currentTierLevel in tierLevelMap) || currentExpirationDate && new Date(currentExpirationDate).getFullYear() >= 2999) {
        setValidTier(false);
      } else {
        setValidTier(true);
      }
    }
  };

  const canShowAdjExp = () => {
    return adjustExpConfig && Object.keys(adjustExpConfig).length;
  };

  const fetchMemberinfo = async (): Promise<any> => {
    let programs = getMemberPrograms();

    if (!programs.length) {
      const programDtls = await generateProgramDetails(memberId!);
      programs = getMemberPrograms();
      programs = (programs.length ? programs : programDtls?.programs) || [];
    }

    await initializeConfig();

    // Add current page info to all filters
    const updatedPrograms = programs.map((filter: any) => {
      return { ...filter, currentPage: 'tierHistory' };
    });
    setQuickFilters(updatedPrograms);

    // Find active filter
    const activeFilter = programs.find((filter: any) => filter.active);

    if (activeFilter) {
      const activeFilterCopy = JSON.parse(JSON.stringify({ ...activeFilter, currentPage: 'tierHistory' }));
      setCurrentFilter(activeFilterCopy);
    }
  };

  const refreshData = async () => {
    await populateHistory();
    await getMemberDetails();
  };

  const processTierHistoryRecord = (tierHistory: any): void => {
    // Find matching tier in member's tiers using tier ID
    const matchingTier = memberInfo?.tiers?.find((memberTier: any) => memberTier._id === tierHistory.tier);
    
    if (matchingTier && matchingTier.policyId) {
      // Always add policyId to tier history record
      tierHistory.policyId = matchingTier.policyId;
      
      // Only update display names if translateTierNames is enabled
      if (memberInfo.program.enrollSettings?.translateTierNames) {
        // Update newTierLevel display name using enum mapping
        if (tierHistory.newTierLevel) {
          const newDisplayName = getTierDisplayName(tierHistory.newTierLevel);
          if (newDisplayName) {
            tierHistory.newTierLevel = newDisplayName;
          }
        }
        
        // Update oldTierLevel display name using enum mapping
        if (tierHistory.oldTierLevel) {
          const oldDisplayName = getTierDisplayName(tierHistory.oldTierLevel);
          if (oldDisplayName) {
            tierHistory.oldTierLevel = oldDisplayName;
          }
        }
      }
      // If translateTierNames is false, level names remain as they are (L1, L2, L3, etc.)
    }
  };

  const populateHistory = async () => {
    if (!currentFilter || !memberId) return;
    if (config && config.showQuickTierFilters && !currentTierFilter) {
      setElementData([]);
      return;
    }

    // Prevent infinite loops by setting a flag
    if (isPopulatingHistory.current) return;
    isPopulatingHistory.current = true;

    try {
      const filter = currentFilter;
      setProgramChoosen(filter.programName);

      let tierHistories: any[] = [];
      let activityIds: string[] = [];
      let memberIds: string[] = [];
      if (Array.isArray(filter.memberIds[0])) {
        filter.memberIds.forEach((ele: string[]) => {
          memberIds = memberIds.concat(ele);
        });
      }
      memberIds = Array.from(new Set(memberIds));
      let memberData = getActiveMemberInfo();
      let memberDataTiers = memberData.tiers || [];
      if(memberDataTiers.length) {
        memberDataTiers.forEach((tier: any) => {
          tierPolicyMap[tier._id] = tier.name;
        });
        setTierPolicyMap(tierPolicyMap);
      }

      const requestMembers: string[] = [memberId];
      const params = {
        sort: JSON.stringify(queryOptions.sort || {}),
        query: JSON.stringify({
          memberId: { $in: requestMembers }
        }),
        populate: JSON.stringify([
          { path: 'createdBy', select: "login" },
          { path: 'memberId.tiers' },
          { path: 'lockedBy', select: "login" }
        ])
      };

      tierHistories = await populateTiers(params);

      // Process tier histories
      tierHistories.forEach((tierHistory: any) => {
        tierHistory.activityId && !activityIds.includes(tierHistory.activityId) && activityIds.push(tierHistory.activityId);

        if (!tierHistory.lockDate && !tierHistory.reason) {
          tierHistory.lockedBy = {};
        }

        if ((tierHistoryConfig && tierHistoryConfig.tierLevelNamesForNever &&
          tierHistoryConfig.tierLevelNamesForNever.includes(tierHistory.newTierLevel)) ||
          new Date(tierHistory.requalsOn).getFullYear() >= 2999) {
          tierHistory.requalsOn = 'Never';
        }

        // Add policyId and update tier level display names
        processTierHistoryRecord(tierHistory);
      });

      // Get activity histories if needed
      if (activityIds.length) {
        const paramsForActivity = {
          query: JSON.stringify({
            _id: { $in: activityIds }
          }),
          select: "ext.comment,subReasonCode,ext.userId,ext.reasonText"
        };

        const activityHistories = await getMemberHistory(paramsForActivity);
        const activityMap: Record<string, any> = {};

        activityHistories.forEach((activity: any) => {
          activityMap[activity._id] = {
            comment: activity.ext && activity.ext.comment,
            user: activity.ext && activity.ext.userId,
            reasonText: activity.ext && activity.ext.reasonText,
            subReason: activity.subReasonCode
          };
        });

        // Add activity info to tier histories
        tierHistories.forEach((tierHistory: any) => {
          if (tierHistory.activityId) {
            const actObj = activityMap[tierHistory.activityId];
            tierHistory.comment = actObj && actObj.comment;
            tierHistory.subReason = actObj && actObj.subReason;
            tierHistory.user = actObj && actObj.user;
            tierHistory.reasonText = actObj && actObj.reasonText;
          }
        });
      }

      if (currentTierFilter) {
        tierHistories = tierHistories.filter((tierHistory: any) => {
          return currentTierFilter.name === tierPolicyMap[tierHistory.tier];
        });
      }

      setElementData(tierHistories || []);

    } catch (err: any) {
      err.errorMessage = err.errorMessage || 'Unable to fetch member tier histories';
      errorAlert(err.errorMessage);
    } finally {
      // Reset the flag after completing
      isPopulatingHistory.current = false;
    }
  };

  const populateHistAndUpdateMem = async () => {
    await populateHistory();
    await generateProgramDetails(memberId!);
    await getMemberDetails();
  };

  const openSideNav = async (formRefKeyValue?: string) => {
    await generateProgramDetails(memberId!);
    const keyToUse = formRefKeyValue || formRefKey;
    setFormRefKey(keyToUse);

    setSidenavContent(
        <DynamicForm
          refKey={keyToUse}
          handlers={handlers}
          currentFilter={currentFilter}
          memberId={memberId}
          parentConfig={parentConfig}
          currentTierFilter={currentTierFilter}
          programData={memberInfo?.program}
        />
    );

    openSidenav();
  };

  const applyProgramFilter = async (filter: any, configFilter?: any, tierFilter?: any) => {
    if (config && config.showQuickTierFilters && tierFilter) {
      const updatedFilters = quickTierFilters.map((p: any) => {
        p.active = false;
        return p;
      });
      tierFilter.active = true;
      setCurrentTierFilter(tierFilter);
      setQuickTierFilters(updatedFilters);
      await populateHistory();
    } else {
      const filterCopy = JSON.parse(JSON.stringify(filter));
      setCurrentFilter(filterCopy);
      await populateHistory();
    }
  };

  const populateESLogs = async (data: any) => {
    const tempData = await getTierHistoryLogs(data._id);
    return tempData;
  };

  const tierSync = async () => {
    const activity = await getActivityTemplate('tier-history', 'tier-sync');
    const memberInfoData = getActiveMemberInfo();
    const currentDate = moment(new Date()).format('YYYY-MM-DDTHH:mm:ss.SSS');

    if (memberInfoData && memberInfoData.loyaltyID) {
      activity.loyaltyID = memberInfoData.loyaltyID;
    }

    activity.memberID = memberId;
    activity.date = currentDate;
    activity.externalTxnId = tierHistoryConfig.extTxnPrefix + getUser('_id') + '-' + currentDate;

    try {
      await memberActivity(activity);
      successAlert('Tier Sync activity posted successfully');
    } catch (error: any) {
      const errorMessage = error.errorMessage || 'Unable to process Activity';
      errorAlert(errorMessage);
    }

    setConfirmDialogOpen(false);
  };

  const confirmationDialog = () => {
    setConfirmDialogOpen(true);
  };

  const hasConfig = (ref: string): boolean => {
    return tierHistoryConfig[ref] ? true : false;
  };

  const handlers = {
    applyProgramFilter,
    populateHistory,
    populateESLogs,
    populateHistAndUpdateMem,
    getMemberDetails,
    setMinAndMaxDateForLockDate,
    refreshData
  };

  return (
    <Box>
      <Banner memberId={memberId} name="tier-history" />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: '17px' }}>
        <Typography variant='title-large' as="h3">{tabName}</Typography>
        <Box sx={{ display: 'flex', gap: 1, mr: 2 }}>
          {isSyncPatronEnabled && hasConfig('tier-sync') && permissions && permissions.activity && permissions.activity.create && (
            <Button
              variant="filled"
              color="primary"
              startIcon={<SyncIcon />}
              onClick={confirmationDialog}
            >
              Sync Patron Now
            </Button>
          )}
          {hasConfig('tier-adjustment') && permissions && permissions.tierAdjustment && permissions.tierAdjustment.update && (
            <Button
              variant="filled"
              color="primary"
              startIcon={<SwapIcon />}
              onClick={() => openSideNav('tier-adjustment')}
            >
              Adjust Tier Status
            </Button>
          )}
          {hasConfig('adjust-expiration') && permissions && permissions.adjustTierExpiration && permissions.adjustTierExpiration.update && validTier && (
            <Button
              variant="filled"
              color="primary"
              startIcon={<SwapIcon />}
              onClick={() => openSideNav('adjust-expiration')}
            >
              Adjust Expiration
            </Button>
          )}
        </Box>
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {config && (
          <DynamicTable
            rows={elementData}
            config={config}
            recordConfig={recordConfig}
            quickFilters={quickFilters}
            currentFilters={currentFilter}
            handlers={handlers}
            currentProgram={programChoosen}
            parentConfig={parentConfig}
            quickTierFilters={quickTierFilters}
          />
        )}
      </Box>
      {tierHistoryConfig && tierHistoryConfig.childConfig && (
        <DialogBox
          open={confirmDialogOpen}
          onClose={() => setConfirmDialogOpen(false)}
          viewType={tierHistoryConfig[tierHistoryConfig.childConfig]?.viewType || 'alert'}
          header={tierHistoryConfig[tierHistoryConfig.childConfig]?.header || 'Tier Sync'}
          data={{
            data: "Are you sure you want to sync the current member Tier to Patron?",
            enableBtn: true
          }}
          config={tierHistoryConfig[tierHistoryConfig.childConfig]}
          enableOkBtn={true}
          okBtn={tierHistoryConfig[tierHistoryConfig.childConfig]?.okBtnLabel || 'Yes'}
          closeBtn={tierHistoryConfig[tierHistoryConfig.childConfig]?.closeBtnLabel || 'No'}
          handlers={{ confirmAction: tierSync }}
          class="cnfrm-area"
        />
      )}
    </Box>
  );
};

export default TierHistory;