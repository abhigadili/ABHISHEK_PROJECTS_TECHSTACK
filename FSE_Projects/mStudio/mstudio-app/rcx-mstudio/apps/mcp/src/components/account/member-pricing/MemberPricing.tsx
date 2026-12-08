import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box,
  Typography
} from '@lm-org/rds';
import moment from 'moment';
import Banner from '../../../shared/layout/banner/Banner';
import DynamicTable from '../../../shared/layout/dynamic-table/DynamicTable';
import { useMemberAccount, useAlert, useMember, useUiConfig } from '@/hooks';

const MemberPricing: React.FC = () => {
  const { id: memberId } = useParams<{ id: string }>();
  const [ELEMENT_DATA, setELEMENT_DATA] = useState<any[]>([]);
  const [quickFilters, setQuickFilters] = useState<any[]>([]);
  const [globalOffers, setGlobalOffers] = useState<any[]>([]);
  const [currentFilter, setCurrentFilter] = useState<any>(null);
  const [config, setConfig] = useState<any>(null);
  const [programChoosen, setProgramChoosen] = useState<string>('');
  const [configurations, setConfigurations] = useState<any>({});
  const [tabName, setTabName] = useState<string>('Member Pricing');

  const { getMemberPrograms, generateProgramDetails } = useMemberAccount();
  const { getListViewConfig, getChildConfig } = useUiConfig();
  const { populateGlobalOffers } = useMember();
  const { errorAlert } = useAlert();

  const populateGlobalOffersData = useCallback(async () => {
    if (!currentFilter || !config) return;
    
    let filter = currentFilter;
    setProgramChoosen(filter.programName);
    let memberIds: string[] = [];

    if (Array.isArray(filter.memberIds[0])) {
      filter.memberIds.forEach((ele: string[]) => {
        memberIds = memberIds.concat(ele);
      });
    } else {
      memberIds = filter.memberIds;
    }

    let allGlobalOffers: any[] = [];
    for (let memberIdValue of memberIds) {
      let currentDate = moment(new Date()).startOf('day').format('YYYY-MM-DDTHH:mm:ss.SSS');
      let globalCouponParams = {
        txnDate: currentDate
      };
      let memberGlobalOffers: any[] = [];
      try {
        memberGlobalOffers = await populateGlobalOffers(memberIdValue, globalCouponParams);
      } catch (e: any) {
        memberGlobalOffers = [];
        const errorMsg = e.errorMessage || 'Unable to global offers';
        errorAlert(errorMsg);
      }
      allGlobalOffers = allGlobalOffers.concat(memberGlobalOffers);
    }
    const allOffers = allGlobalOffers;
    const processedData = allOffers.map((c: any, idx: number) => {
      if (c.timesUsed > 0) {
        if (c.timesUsed > 0 && config && (config.redeemBenefit || config.markSingleUseRedeemed && c.singleUse)) {
          c.status = 'Redeemed';
          return c;
        }
      }
      if (c.isCancelled) {
        c.status = 'Cancelled';
      } else if (new Date(c.expiresOn).getTime() < new Date().getTime()) {
        c.status = 'Expired';
      } else {
        c.status = 'Active';
      }
      if (c._id) {
        c._id = c._id + idx;
      }
      return c;
    });
    setELEMENT_DATA(processedData);
  }, [currentFilter, config, populateGlobalOffers, errorAlert]);

  const fetchMemberinfo = useCallback(async (): Promise<any> => {
    let programs = getMemberPrograms();
    if (!programs.length) {
      const programDtls = await generateProgramDetails(memberId!);
      programs = getMemberPrograms();
      programs = (programs.length ? programs : programDtls?.programs) || [];
    }
    setQuickFilters(programs);

    programs = programs.map((e: any) => ({ ...e, currentPage: 'member-pricing' }));
    let activeFilter: any = programs.find((e: any) => e.active);
    if (activeFilter) {
      setCurrentFilter(activeFilter);
    }
  }, [memberId, getMemberPrograms, generateProgramDetails]);

  
  useEffect(() => {
    const initialize = async () => {
      const listConfig = await getListViewConfig('member-pricing');
      const configs = await getChildConfig('member-pricing', 'configurations') || {};
      setConfigurations(configs);
      setTabName(configs.tabName || 'Member Pricing');
      setConfig(listConfig);
      
      if (memberId) {
        await fetchMemberinfo();
      }
    };

    initialize();
  }, [memberId, getListViewConfig, fetchMemberinfo]);

  useEffect(() => {
    if (currentFilter && config) {
      populateGlobalOffersData();
    }
  }, [currentFilter, config, populateGlobalOffersData]);

  const applyProgramFilter = (filter: any): void => {
    setCurrentFilter(JSON.parse(JSON.stringify(filter)));
    populateGlobalOffersData();
  };

  const handlers = {
    applyProgramFilter
  };

  return (
    <Box>
      <Banner memberId={memberId} name="coupons" />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: '17px' }}>
        <Typography {...({ variant: "title-large", sx: { m: 0 } } as any)} className="host-large-title">
          {(config && config.label) || 'Member Pricing'}
        </Typography>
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

export default MemberPricing;

