import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box,
  Typography
} from '@lm-org/rds';
import moment from 'moment';
import DateRange from '../../../shared/layout/date-range/DateRange';
import DynamicTable from '../../../shared/layout/dynamic-table/DynamicTable';
import Banner from '../../../shared/layout/banner/Banner';
import { useMemberAccount, useMember, useUiConfig, useAlert } from '@/hooks';

const TransferSummary: React.FC = () => {
  const { id: memberId } = useParams<{ id: string }>();
  const [config, setConfig] = useState<any>(null);
  const [fetchQuery, setFetchQuery] = useState<any>({});
  const [ELEMENT_DATA, setELEMENT_DATA] = useState<any[]>([]);
  const [fromDate, setFromDate] = useState<any>(moment().subtract(30, 'days').startOf('day'));
  const [toDate, setToDate] = useState<any>(moment().endOf('day'));
  const [currentFilter, setCurrentFilter] = useState<any>(null);
  const [quickFilters, setQuickFilters] = useState<any[]>([]);
  const [programChoosen, setProgramChoosen] = useState<string>('');
  const [tabName, setTabName] = useState<string>('Transfer Summary');
  const [configurations, setConfigurations] = useState<any>({});

  const { getMemberPrograms, generateProgramDetails } = useMemberAccount();
  const { getListViewConfig, getConfig, getChildConfig } = useUiConfig();
  const { getMemberHistory } = useMember();
  const { errorAlert } = useAlert();

  useEffect(() => {
    const initialize = async () => {
      const listConfig = await getListViewConfig('transfer-summary');
      setConfig(listConfig);
      const transferSummaryConfig = await getConfig('transfer-summary') || {};
      setFetchQuery(transferSummaryConfig['fetch-query'] || {});
      const configs = await getChildConfig('configurations', 'transfer-summary') || {};
      setConfigurations(configs);
      setTabName(configs.tabName || 'Transfer Summary');

      if (memberId) {
        await fetchMemberInfo();
      }
    };

    initialize();
  }, [memberId]);

  useEffect(() => {
    if (currentFilter && fromDate && toDate) {
      populateHistory();
    }
  }, [currentFilter, fromDate, toDate]);

  const fetchMemberInfo = async (): Promise<any> => {
    let programs = getMemberPrograms();
    if (!programs.length) {
      const programDtls = await generateProgramDetails(memberId!);
      programs = getMemberPrograms();
      programs = (programs.length ? programs : programDtls?.programs) || [];
    }
    setQuickFilters(programs);
    programs = programs.map((e: any) => ({ ...e, currentPage: 'transferSummary' }));
    let activeFilter: any = programs.find((e: any) => e.active);
    if (activeFilter) {
      setCurrentFilter(activeFilter);
    }
  };

  const populateHistory = useCallback(async () => {
    if (!currentFilter) return;

    let filter = currentFilter;
    setProgramChoosen(filter.programName);
    let memberIds: string[] = [];

    if (Array.isArray(filter.memberIds[0])) {
      filter.memberIds.forEach((ele: string[]) => {
        memberIds = memberIds.concat(ele);
      });
    }

    let params = {
      sort: JSON.stringify({ date: -1 }),
      query: JSON.stringify(Object.assign({
        memberID: { $in: memberIds },
        date: {
          $gte: moment(fromDate).startOf('day').toISOString(),
          $lte: moment(toDate).endOf('day').toISOString()
        }
      }, fetchQuery))
    };

    try {
      let memberHistory: any = await getMemberHistory(params);
      setELEMENT_DATA(memberHistory || []);
    } catch (err: any) {
      const errMsg = err.errorMessage || 'Unable to fetch member activity histories';
      errorAlert(errMsg);
    }
  }, [currentFilter, fromDate, toDate, fetchQuery, getMemberHistory, errorAlert]);

  const populateData = (data: { fromDate: any; toDate: any }) => {
    setFromDate(data.fromDate);
    setToDate(data.toDate);
  };

  const updateData = () => {
    setELEMENT_DATA([]);
  };

  const applyProgramFilter = async (filter: any) => {
    setCurrentFilter(JSON.parse(JSON.stringify(filter)));
  };

  const handlers = {
    applyProgramFilter,
    populateHistory
  };

  return (
    <Box>
      <Banner memberId={memberId} name="transfer-summary" />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: '17px' }}>
        <Typography variant="title-large" as="h3" className="host-large-title">{tabName}</Typography>
        <Box sx={{ mr: 2 }}>
          <DateRange
            inputData={{ fromDate, toDate }}
            onPopulateData={populateData}
            onUpdateTable={updateData}
          />
        </Box>
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {config && (
          <DynamicTable
            rows={ELEMENT_DATA}
            config={config}
            quickFilters={quickFilters}
            currentFilters={currentFilter}
            handlers={handlers}
            currentProgram={programChoosen}
          />
        )}
      </Box>
    </Box>
  );
};

export default TransferSummary;

