import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box,
  Typography
} from '@lm-org/rds';
import Banner from '../../../shared/layout/banner/Banner';
import DynamicTable from '../../../shared/layout/dynamic-table/DynamicTable';
import { useMemberAccount, useMember, useUiConfig, useAlert } from '@/hooks';

const TermsAndConditions: React.FC = () => {
  const { id: memberId } = useParams<{ id: string }>();
  const [ELEMENT_DATA, setELEMENT_DATA] = useState<any[]>([]);
  const [programChoosen, setProgramChoosen] = useState<string>('');
  const [currentFilter, setCurrentFilter] = useState<any>(null);
  const [quickFilters, setQuickFilters] = useState<any[]>([]);
  const [config, setConfig] = useState<any>(null);
  const [tabName, setTabName] = useState<string>('Terms & Conditions');
  const [configurations, setConfigurations] = useState<any>({});

  const { getMemberPrograms, generateProgramDetails } = useMemberAccount();
  const { getListViewConfig, getChildConfig } = useUiConfig();
  const { populatePreferences } = useMember();
  const { errorAlert } = useAlert();

  useEffect(() => {
    const initialize = async () => {
      const listConfig = await getListViewConfig('terms-conditions');
      setConfig(listConfig);
      const configs = await getChildConfig('configurations', 'terms-conditions') || {};
      setConfigurations(configs);
      setTabName(configs.tabName || 'Terms & Conditions');
      
      if (memberId) {
        await fetchMemberinfo();
      }
    };

    initialize();
  }, [memberId]);

  useEffect(() => {
    if (currentFilter) {
      populateTermsAndConditions();
    }
  }, [currentFilter]);

  const fetchMemberinfo = async (): Promise<any> => {
    let programs = getMemberPrograms();
    if (!programs.length) {
      const result = await generateProgramDetails(memberId!);
      programs = result.programs || [];
    }
    setQuickFilters(programs);
    
    programs.forEach((filter: any) => {
      const filterWithCurrentPage = {
        ...filter,
        currentPage: 't&c'
      };
      if (filterWithCurrentPage.active) {
        const activeFilter = JSON.parse(JSON.stringify(filterWithCurrentPage));
        setCurrentFilter(activeFilter);
        populateTermsAndConditions();
      }
    });
  };

  const populateTermsAndConditions = useCallback(async () => {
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
      query: JSON.stringify({
        memberId: {$in: memberIds},
        category: {$in:["T&C"]}
      }),
      sort: JSON.stringify({createdAt: -1})
    };
    
    try {
      const preferences = await populatePreferences(params);
      setELEMENT_DATA(preferences);
    } catch (err: any) {
      const errMsg = err.errorMessage || 'Error while fetching Terms & Conditions';
      errorAlert(errMsg);
    }
  }, [currentFilter, populatePreferences, errorAlert]);

  const applyProgramFilter = (filter: any): void => {
    setCurrentFilter(JSON.parse(JSON.stringify(filter)));
    populateTermsAndConditions();
  };

  const handlers = {
    applyProgramFilter,
    populateTermsAndConditions
  };

  return (
    <Box>
      <Banner memberId={memberId} name="terms-and-conditions" />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: '17px' }}>
        <Typography variant="title-large" className="host-large-title">{tabName}</Typography>
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {config && (
          <DynamicTable
            rows={ELEMENT_DATA}
            config={config}
            handlers={handlers}
            quickFilters={quickFilters}
            currentProgram={programChoosen}
          />
        )}
      </Box>
    </Box>
  );
};

export default TermsAndConditions;

