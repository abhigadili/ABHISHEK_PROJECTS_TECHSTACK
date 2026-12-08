import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box,
  Typography,
  Select
} from '@lm-org/rds';
import moment from 'moment';
import Banner from '../../../shared/layout/banner/Banner';
import DynamicTable from '../../../shared/layout/dynamic-table/DynamicTable';
import DateRange from '../../../shared/layout/date-range/DateRange';
import { useAlert, useMember, useMemberAccount, useUiConfig, useProgram, useAuth } from '@/hooks';
import { ActivityParams } from '@/types';

const AdjustmentHistory: React.FC = () => {
  const { id: memberId } = useParams<{ id: string }>();
  const { showAlert } = useAlert();
  const { populateAdjustmentHistory, populateHistoryLogs, memberActivity } = useMember();
  const { getMemberPrograms, generateProgramDetails, fetchLoyaltyInfoAsync } = useMemberAccount();
  const { populateProgramPurses } = useProgram();
  const { getListViewConfig, getConfig, getChildConfig } = useUiConfig();
  const { errorAlert, successAlert } = useAlert();
  const { getUser } = useAuth();

  // State
  const [sub, setSub] = useState<any>(null);
  const [programChoosen, setProgramChoosen] = useState<string>('');
  const [currentFilter, setCurrentFilter] = useState<any>(null);
  const [quickFilters, setQuickFilters] = useState<any[]>([]);
  const [adjustmentHistoryCfg, setAdjustmentHistoryCfg] = useState<any>({});
  const [fetchQuery, setFetchQuery] = useState<any>({});
  const [tabName, setTabName] = useState<string>('Adjustment History');
  const [configurations, setConfigurations] = useState<any>({});
  const [adjustmentTypes, setAdjustmentTypes] = useState<any[]>([
    { name: 'All', value: 'Adjustment' },
    { name: 'Adjustment Coupon', value: 'Adjustment Coupon' },
    { name: 'Adjustment Point', value: 'Adjustment Point' },
  ]);
  const [selectedAdjustmentFilter, setSelectedAdjustmentFilter] = useState<string>('Adjustment');
  const [fromDate, setFromDate] = useState<any>(moment().subtract(30, 'days').startOf('day'));
  const [toDate, setToDate] = useState<any>(moment().endOf('day'));
  const [ELEMENT_DATA, setELEMENT_DATA] = useState<any[]>([]);
  const [allRecords, setAllRecords] = useState<any[]>([]);
  const [config, setConfig] = useState<any>(null);
  const [maxDays, setMaxDays] = useState<any>(null);

  const canCancelActivity = (action: any, data: any): boolean => {
    return data.status !== 'Cancelled';
  };

  const cancelActivity = async (data: any) => {
    try {
      let loyaltyInfo = await fetchLoyaltyInfoAsync(memberId!);
      const currentDate = new Date();
      const payload: any = {
        type: 'Cancellation',
        date: new Date(),
        srcChannelID: 'Corporate',
        srcChannelType: 'MCP',
        loyaltyID: loyaltyInfo.loyaltyID || loyaltyInfo.altID,
        memberID: memberId,
        externalTxnId: 'mcpCancelAdj-' + getUser('_id') + '-' + currentDate,
        couponCode: '_id:' + data._id
      };
      await memberActivity(payload);
      successAlert('Adjustment cancellation is successful');
      await populateAdjustmentHistoryFunc();
    } catch (err: any) {
      errorAlert('Error cancelling adjustment activity');
    }
  };

  // Handlers
  const handlers = {
    applyProgramFilter: async (filter: any) => {
      setCurrentFilter(JSON.parse(JSON.stringify(filter)));
      await populateAdjustmentHistoryFunc();
    },

    populateAdjustmentHistory: () => {
      populateAdjustmentHistoryFunc();
    },

    canCancelActivity,
    cancelActivity
  };

  const populateLogs = async (histories: any[]) => {
    if (!histories || !histories.length) {
      return {};
    }
    const ids = histories
      .filter((h: any) => h && h.result && (!h.result.log || h.result.log.length === 0))
      .map((h: any) => h._id);
    if (ids.length) {
      try {
        const data = await populateHistoryLogs(ids);
        const response = data.reduce((result: any, record: any) => {
          try {
            result[record.activityId] = JSON.parse(record.payload).result.log;
          } catch (error) {
            result[record.activityId] = [];
          }
          return result;
        }, {});
        return response;
      } catch (error) {
        console.error('Error fetching logs:', error);
        return {};
      }
    }
    return {};
  };

  const populateAdjustmentHistoryFunc = async (activeFilter: any = '') => {
    if ((!currentFilter && !activeFilter) || !memberId) return;

    let filter = currentFilter || activeFilter;
    setProgramChoosen(filter.programName);
    let memberIds: string[] = [];

    if (Array.isArray(filter.memberIds[0])) {
      filter.memberIds.forEach((ele: any) => {
        memberIds = memberIds.concat(ele);
      });
    } else {
      memberIds = filter.memberIds;
    }

    let adjustmentHistories: any[] = [];
    const query = {
      memberID: { $in: memberIds },
      date: {
        $gte: moment(fromDate).startOf('day').toISOString(),
        $lte: moment(toDate).endOf('day').toISOString()
      },
      externalTxnId: { $regex: "^mcpPointAdj-|^mcpCouponAdj-" },
      type: { '$in': ['Adjustment', 'Adjustment Coupon'] },
    };
    Object.assign(query, fetchQuery);
    let params: any = {
      query: JSON.stringify(query),
      populate: JSON.stringify({ path: 'createdBy', select: "login" }),
      sort: JSON.stringify({ date: -1 })
    };

    if (sessionStorage.getItem('MODE') === 'Primary') {
      delete params.populate;
    }

    try {
      adjustmentHistories = await populateAdjustmentHistory(params);

      if (adjustmentHistories && adjustmentHistories.length && sessionStorage.getItem('MODE') === 'Primary') {
        let policyNames: string[] = [];
        let policyMultiplierMap: Record<string, number> = {};

        adjustmentHistories.forEach((ah: any) => {
          if (policyNames.indexOf(ah.couponCode) === -1) {
            policyNames.push(ah.couponCode);
          }
        });

        let pursePolicies = await populateProgramPurses(policyNames);
        pursePolicies.forEach((policy: any) => {
          policyMultiplierMap[policy.name] = policy.ptMultiplier || 1;
        });

        adjustmentHistories.forEach((ah: any) => {
          ah.value = ah.value / (policyMultiplierMap[ah.couponCode] || 1);
        });
      }

      const logs = await populateLogs(adjustmentHistories);
      for (let history of adjustmentHistories) {
        if (logs[history._id]) {
          history.result.log = logs[history._id] || [];
        }
      }

      updateAdjustmentHistoryTable(adjustmentHistories || []);
      // setCurrentFilter(JSON.parse(JSON.stringify(filter)));
      //applyFilter(selectedAdjustmentFilter);
      } catch (error: any) {
      const errorMessage = error.errorMessage || 'Unable to fetch member adjustment histories';
      errorAlert(errorMessage);
    }
  };

  const updateAdjustmentHistoryTable = (data: any[]) => {
    data.forEach((history: any) => {
      if (history.type === 'Adjustment Coupon') {
        const log = history.result.log || [];
        log.forEach((element: any) => {
          if (element.action === 'giveOfferByLookup') {
            history['couponCode'] = element.result && element.result.length && element.results[0]?.name;
          }
        });
      } else if (history.type === 'Adjustment') {
        history['type'] = 'Adjustment Point';
      }
    });
    setELEMENT_DATA(data);
    setAllRecords(data);
  };

  const applyFilter = (filterValue: string) => {
    let data = allRecords.filter((eachRow: any) => {
      if (eachRow.type.trim().toLowerCase().includes(filterValue.trim().toLowerCase())) {
        return eachRow;
      }
    });
    setELEMENT_DATA(data);
  };

  const fetchMemberInfo = async () => {
    let programs: any = await getMemberPrograms();
    if (!programs.length) {
      const programDtls = await generateProgramDetails(memberId!);
      programs = getMemberPrograms();
      programs = (programs.length ? programs : programDtls?.programs) || [];
    }
    setQuickFilters(programs);
    programs = programs.map((e: any) => ({ ...e, currentPage: 'adjustmentHistory' }));
    let activeFilter: any = programs.find((e: any) => e.active);
    if (activeFilter) {
      setCurrentFilter(activeFilter);
    }
  };

  const populateData = (data: { fromDate: any; toDate: any }) => {
    setFromDate(data.fromDate);
    setToDate(data.toDate);
  };

  const updateData = () => {
    updateAdjustmentHistoryTable([]);
  };

  // Effects
  useEffect(() => {
    const initializeComponent = async () => {
      if (!memberId) return;

      try {
        const configData = await getListViewConfig('adjustment-history');
        setConfig(configData);
        const adjHistoryCfg = await getConfig('adjustment-history') || {};
        setAdjustmentHistoryCfg(adjHistoryCfg);
        setFetchQuery(adjHistoryCfg['fetch-query'] || {});
        const configs = await getChildConfig('configurations', 'adjustment-history') || {};
        setConfigurations(configs);
        setTabName(configs.tabName || 'Adjustment History');
        const defaultAdjustmentTypes = [
          { name: 'All', value: 'Adjustment' },
          { name: 'Adjustment Coupon', value: 'Adjustment Coupon' },
          { name: 'Adjustment Point', value: 'Adjustment Point' },
        ];
        setAdjustmentTypes(adjHistoryCfg['activity-filters'] || defaultAdjustmentTypes);
        await fetchMemberInfo();
      } catch (err) {
        console.error("Error fetching main config:", err);
        errorAlert("Failed to load adjustment history configuration");
      }
    };

    initializeComponent();
  }, [memberId]);

  useEffect(() => {
    if (currentFilter) {
      populateAdjustmentHistoryFunc();
    }
  }, [fromDate, toDate, currentFilter]);

  useEffect(() => {
    if (selectedAdjustmentFilter) {
      applyFilter(selectedAdjustmentFilter);
    }
  }, [selectedAdjustmentFilter, allRecords]);

  if (!config) {
    return null;
  }

  return (
    <Box>
      <Banner memberId={memberId} name="adjustment-history" />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: '17px' }}>
        <Typography {...({ variant: "title-large", sx: { m: 0 } } as any)} className="host-large-title">{tabName}</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Box sx={{ minWidth: 200 }}>
            <Select
              id="adjustment-type-select"
              label="Adjustment type"
              value={selectedAdjustmentFilter}
              onChange={(value) => setSelectedAdjustmentFilter(value as string)}
              options={adjustmentTypes.map((adjustmentType) => ({
                value: adjustmentType.value,
                label: adjustmentType.name
              }))}
            />
          </Box>
          <DateRange
            name="adjustment-history"
            onPopulateData={populateData}
            onUpdateTable={updateData}
          />
        </Box>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <DynamicTable
          rows={ELEMENT_DATA}
          config={config}
          handlers={handlers}
          quickFilters={quickFilters}
          currentProgram={programChoosen}
          currentFilters={currentFilter}
        />
      </Box>
    </Box>
  );
};

export default AdjustmentHistory;
