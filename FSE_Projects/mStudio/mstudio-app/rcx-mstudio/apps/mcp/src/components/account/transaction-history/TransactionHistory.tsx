import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box,
  Typography
} from '@lm-org/rds';
import moment from 'moment';
import DialogBox from '../../../shared/layout/dialog-box/DialogBox';
import { useSidenav } from '../../../contexts/SidenavContext';
import DateRange from '../../../shared/layout/date-range/DateRange';
import DynamicTable from '../../../shared/layout/dynamic-table/DynamicTable';
import { useMemberAccount, useMember, useUiConfig, useAlert, useProgram, useAuth } from '@/hooks';

const TransactionHistory: React.FC = () => {
  const { id: memberId } = useParams<{ id: string }>();
  const [config, setConfig] = useState<any>(null);
  const [listViewConfig, setListViewConfig] = useState<any>({ data: [] });
  const [quickFilters, setQuickFilters] = useState<any[]>([]);
  const [ELEMENT_DATA, setELEMENT_DATA] = useState<any[]>([]);
  const [programChoosen, setProgramChoosen] = useState<string>('');
  const [currentFilter, setCurrentFilter] = useState<any>(null);
  const [fetchQuery, setFetchQuery] = useState<any>({});
  const [fromDate, setFromDate] = useState<any>(moment().subtract(30, 'days').startOf('day'));
  const [toDate, setToDate] = useState<any>(moment().endOf('day'));
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogData, setDialogData] = useState<any>(null)
  const [tabName, setTabName] = useState<string>('Transaction History');
  const [configurations, setConfigurations] = useState<any>({});
  const parentConfig = 'transaction-history';

  const { getMemberPrograms, generateProgramDetails } = useMemberAccount();
  const { getConfig, getChildConfig } = useUiConfig();
  const { getMemberHistory, getAccrualItems } = useMember();
  const { populateRules, populateProgramPurses } = useProgram();
  const { getServerInfo } = useAuth();
  const { errorAlert } = useAlert();
  const { openSidenav, setSidenavContent } = useSidenav();
  

  useEffect(() => {
    const initialize = async () => {
      const mainConfig = await getConfig('transaction-history');
      setConfig(mainConfig);
      setListViewConfig(mainConfig['listview'] || { data: [] });
      setFetchQuery(mainConfig['fetch-query'] || {});
      const configs = await getChildConfig('configurations', 'transaction-history') || {};
      setConfigurations(configs);
      setTabName(configs.tabName || 'Transaction History');
      
      if (memberId) {
        await fetchMemberinfo();
      }
    };

    initialize();
  }, [memberId]);

  useEffect(() => {
    if (currentFilter && fromDate && toDate) {
      populateTransactionHistory();
    }
  }, [currentFilter, fromDate, toDate]);

  const fetchMemberinfo = async (): Promise<any> => {
    let programs = getMemberPrograms();
    if (!programs.length) {
      const programDtls = await generateProgramDetails(memberId!);
      programs = getMemberPrograms();
      programs = (programs.length? programs : programDtls?.programs) || [];
    }
    setQuickFilters(programs);
    
    programs.forEach((filter: any) => {
      if (filter.active) {
        const activeFilter = JSON.parse(JSON.stringify(filter));
        setCurrentFilter(activeFilter);
      }
    });
  };

  const populateTransactionHistory = useCallback(async (fetch = true, dateFilter: { fromDate?: any; toDate?: any } | null = null) => {
    if (!currentFilter) return;
    
    setProgramChoosen(currentFilter['programName']);
    let filter = currentFilter;
    let memberIds: string[] = [];
    let programIds: string[] = [];
    
    if (filter && filter.memberIds && Array.isArray(filter.memberIds[0])) {
      filter.memberIds.forEach((ele: string[]) => {
        memberIds = memberIds.concat(ele);
      });
    }
    
    let params: any = {
      sort: JSON.stringify({date: -1}),
      query: JSON.stringify(Object.assign({
        memberID: { $in: memberIds},
        program: {$in: filter && filter.programIds},
        date: {
          $gte: moment(dateFilter && dateFilter.fromDate || fromDate).startOf('day').toISOString(),
          $lte: moment(dateFilter && dateFilter.toDate || toDate).endOf('day').toISOString()
        }
      }, fetchQuery)),
      select: config?.['query-options']?.select
    };
    
    let serverInfo = getServerInfo();
    params['limit'] = serverInfo && serverInfo.ACTIVITY_HISTORY_QUERY_LIMIT ?
      Number(serverInfo.ACTIVITY_HISTORY_QUERY_LIMIT) : 501;

    try {
      let memberHistory: any = await getMemberHistory(params);
      if (dateFilter && dateFilter.fromDate) {
        return memberHistory;
      }
      setELEMENT_DATA(memberHistory);
    } catch (err: any) {
      const errMsg = err.errorMessage || 'Error while fetching transaction history';
      errorAlert(errMsg);
    }
  }, [currentFilter, fromDate, toDate, fetchQuery, config, getMemberHistory, getServerInfo, errorAlert]);

  const showAccruals = async (act: any, cfg: any) => {
    let params = {
      query: JSON.stringify({activity: act._id || act})
    };
    try {
      let accruals = await getAccrualItems(params);
      let ruleIds: string[] = [];
      let pursePolicyIds: string[] = [];
      let ruleMap: Record<string, any> = {};
      let pursePolicyMap: Record<string, any> = {};
      let ptMultiplierMap: Record<string, number> = {};
      
      accruals.forEach((acc: any) => {
        ruleIds.push(acc.rule);
        pursePolicyIds.push(acc.pursePolicy);
      });
      
      let ruleParams = {
        query: JSON.stringify({_id: {$in: ruleIds}}),
        select: 'name,desc'
      };
      let pursePolicyParams = {
        query: JSON.stringify({_id: {$in: pursePolicyIds}}),
        select: 'name,ptMultiplier'
      };
      
      let rules = await populateRules(ruleParams);
      let pursePolicies = await populateProgramPurses(pursePolicyParams);
      
      rules.forEach((rule: any) => ruleMap[rule._id] = rule);
      pursePolicies.forEach((policy: any) => {
        pursePolicyMap[policy._id] = policy;
        ptMultiplierMap[policy.name] = policy.ptMultiplier || 1;
      });
      
      accruals.forEach((accrual: any) => {
        accrual.ruleName = ruleMap[accrual.rule] && ruleMap[accrual.rule].name;
        accrual.ruleDesc = ruleMap[accrual.rule] && ruleMap[accrual.rule].desc;
        accrual.pursePolicy = pursePolicyMap[accrual.pursePolicy] && pursePolicyMap[accrual.pursePolicy].name;
      });

      setDialogData({
          rows: accruals,
          header: cfg.desc,
          viewType: cfg && cfg.viewType || 'listView',
          parentConfig: parentConfig,
          configName: (cfg && cfg.childConfig),
          config: cfg,
          quickFilters: quickFilters,
          currentFilters: currentFilter,
          currentProgram: programChoosen
        })
        setDialogOpen(true);
    } catch (err: any) {
      errorAlert(err.errorMessage || 'Error fetching accruals');
    }
  };

  const loadPointsHistory = (trans: any) => {
    return trans.result && trans.result.data && trans.result.data.purses || [];
  };

  const populateData = (data: { fromDate: any; toDate: any }) => {
    setFromDate(data.fromDate);
    setToDate(data.toDate);
  };

  const applyProgramFilter = (filter: any, config: any, purseFilter: any) => {
    setCurrentFilter(JSON.parse(JSON.stringify(filter)));
  };

  const canShowEarnDetails = (config: any, data: any) => {
    if (data && data.type === 'Accrual') {
      return true;
    }
    return false;
  };

  const handlers = {
    fetchData: loadPointsHistory,
    populateTransactionHistory,
    applyProgramFilter,
    showAccruals,
    canShowEarnDetails
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: '17px' }}>
        <Typography variant="title-large" className="host-large-title">
          {tabName}
        </Typography>
        <Box sx={{ mr: 2 }}>
          <DateRange
            inputData={{ fromDate, toDate }}
            onPopulateData={populateData}
          />
        </Box>
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {config && (
          <DynamicTable
            rows={ELEMENT_DATA}
            handlers={handlers}
            config={listViewConfig}
            quickFilters={quickFilters}
            currentFilters={currentFilter}
            currentProgram={programChoosen}
            customCSVDownload={{fetchFrom: 'populateTransactionHistory', fromDate, toDate}}
            parentConfig={parentConfig}
          />
        )}
      </Box>
      <DialogBox
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        header={dialogData?.header}
        rows={dialogData?.rows}
        viewType={dialogData?.viewType}
        configName={dialogData?.configName}
        data={dialogData}
        parentConfig = {parentConfig}
        handlers={handlers}
      />
    </Box>
  );
};

export default TransactionHistory;

