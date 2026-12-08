import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box,
  Typography
} from '@lm-org/rds';
import _ from 'lodash';
import DynamicTable from '../../../shared/layout/dynamic-table/DynamicTable';
import { useMemberAccount, useMember, useUiConfig } from '@/hooks';

const MergeHistory: React.FC = () => {
  const { id: memberId } = useParams<{ id: string }>();
  const [config, setConfig] = useState<any>(null);
  const [ELEMENT_DATA, setELEMENT_DATA] = useState<any[]>([]);
  const [recordConfig, setRecordConfig] = useState<any>({ data: [], name: '' });
  const [prgCardTypes, setPrgCardTypes] = useState<any>(null);
  const [queryOptions, setQueryOptions] = useState<any>({});
  const [quickFilters, setQuickFilters] = useState<any[]>([]);
  const [currentFilter, setCurrentFilter] = useState<any>(null);
  const [programChoosen, setProgramChoosen] = useState<string>('');

  const { getMemberPrograms, generateProgramDetails } = useMemberAccount();
  const { getListViewConfig, getConfig, getRecordConfig, getChildConfig } = useUiConfig();
  const { getMergeHistories, getVictim, populateLoyaltyIds, populateMember } = useMember();
  const [tabName, setTabName] = useState<string>('Merge History');
  const [configurations, setConfigurations] = useState<any>({});

  useEffect(() => {
    const initialize = async () => {
      const listConfig = await getListViewConfig('merge-history');
      setConfig(listConfig);
      const configs = await getChildConfig('configurations', 'merge-history') || {};
      setConfigurations(configs);
      setTabName(configs.tabName || 'Merge History');
      setQueryOptions(listConfig['query-options'] || {});
      const recConfig = getRecordConfig('merge-history') || { data: [], name: '' };
      setRecordConfig(recConfig);
      const cardTypes = await getConfig('card-types') || {};
      setPrgCardTypes(cardTypes);

      if (memberId) {
        await fetchMemberinfo();
      }
    };

    initialize();
  }, [memberId]);

  const getPrimaryLid = (lids: any[], type: any) => {
    let res;
    let currTypeLids = lids.filter((x: any) => x.name === type);
    if (currTypeLids.length) {
      res = (currTypeLids.find((x: any) => x.primary) || currTypeLids[0]).loyaltyId;
    }
    return res;
  };

  const fetchMemberinfo = async (): Promise<any> => {
    let programs: any = getMemberPrograms();
    if (!programs.length) {
      const programDtls = await generateProgramDetails(memberId!);
      programs = getMemberPrograms();
      programs = (programs.length ? programs : programDtls?.programs) || [];
    }
    setQuickFilters(programs);
    programs = programs.map((e: any) => ({ ...e, currentPage: 'mergehistory' }));
    let activeFilter: any = programs.find((e: any) => e.active);
    if (activeFilter) {
      setCurrentFilter(activeFilter);
    }
  };

  const getMergeHistory = async () => {
    if (!currentFilter) return;

    try {
      const data = await getMergeHistories(memberId!, queryOptions);
      let mergeHistoryVictims = _.uniq(data.map((d: any) => d.victimId));
      let mergetrailRes = await getVictim(memberId!, { returnType: 'array', limit: 1000 });
      let LIDFoundVictims: string[] = [];
      let piDetailsFoundVictims: string[] = [];

      mergetrailRes.forEach((mt: any) => {
        data.forEach((d: any) => {
          if (mt._id === d.victimId) {
            if (mt.victim) {
              d.firstName = mt.victim.firstName;
              d.lastName = mt.victim.lastName;
              d.email = mt.victim.email;
              d.cellPhone = mt.victim.cellPhone;
              if (!piDetailsFoundVictims.includes(d.victimId)) {
                piDetailsFoundVictims.push(d.victimId);
              }
            }
            if (mt.loyaltyIds && mt.loyaltyIds.length) {
              d.loyaltyId = getPrimaryLid(mt.loyaltyIds, prgCardTypes?.default);
              if (!d.loyaltyId) {
                d.loyaltyId = getPrimaryLid(mt.loyaltyIds, prgCardTypes?.alt);
              }
              if (!LIDFoundVictims.includes(d.victimId)) {
                LIDFoundVictims.push(d.victimId);
              }
            }
          }
        });
      });

      let LIDNotFoundVictims = _.difference(mergeHistoryVictims, LIDFoundVictims);
      if (LIDNotFoundVictims.length) {
        let params = {
          query: JSON.stringify({ memberId: { $in: LIDNotFoundVictims } }),
          select: 'memberId,loyaltyId,name,primary'
        };
        try {
          const loyaltyIds = await populateLoyaltyIds(params);
          data.forEach((d: any) => {
            if (!d.loyaltyId) {
              let lids = loyaltyIds.filter((l: any) => l.memberId === d.victimId);
              if (lids.length) {
                d.loyaltyId = getPrimaryLid(lids, prgCardTypes?.default);
                if (!d.loyaltyId) {
                  d.loyaltyId = getPrimaryLid(lids, prgCardTypes?.alt);
                }
              }
            }
          });
        } catch (err) {
          console.log(err);
        }
      }

      let piDetailsNotFoundVictims = _.difference(mergeHistoryVictims, piDetailsFoundVictims);
      if (piDetailsNotFoundVictims.length) {
        let memberParams = {
          query: JSON.stringify({ _id: { $in: piDetailsNotFoundVictims } })
        };
        try {
          const memRes = await populateMember(memberParams);
          data.forEach((d: any) => {
            if (piDetailsNotFoundVictims.includes(d.victimId)) {
              let mem = memRes.find((m: any) => m._id === d.victimId);
              if (mem) {
                d.firstName = mem.firstName;
                d.lastName = mem.lastName;
                d.email = mem.email;
                d.cellPhone = mem.cellPhone;
              }
            }
          });
        } catch (err) {
          console.log(err);
        }
      }

      setELEMENT_DATA(data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    if (currentFilter && queryOptions && prgCardTypes) {
      getMergeHistory();
    }
  }, [currentFilter, queryOptions, prgCardTypes]);

  const applyProgramFilter = (filter: any): void => {
    setCurrentFilter(JSON.parse(JSON.stringify(filter)));
    setProgramChoosen(filter.programName);
  };

  const handlers = {
    getMergeHistory,
    applyProgramFilter
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: '17px' }}>
        <Typography variant="title-large" as="h3" className="host-large-title">{tabName}</Typography>
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {config && (
          <DynamicTable
            rows={ELEMENT_DATA}
            config={config}
            handlers={handlers}
            recordConfig={recordConfig}
            quickFilters={quickFilters}
            currentFilters={currentFilter}
            currentProgram={programChoosen}
          />
        )}
      </Box>
    </Box>
  );
};

export default MergeHistory;

