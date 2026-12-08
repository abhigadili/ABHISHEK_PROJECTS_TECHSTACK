import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Select
} from '@lm-org/rds';
import { AddCircle as AddCircleIcon } from '@mui/icons-material';
import { useSidenav } from '../../../contexts/SidenavContext';
import Banner from '../../../shared/layout/banner/Banner';
import DynamicTable from '../../../shared/layout/dynamic-table/DynamicTable';
import DynamicForm from '../../../shared/layout/dynamic-form/DynamicForm';
import { useAlert, useMember, useMemberAccount,  useUiConfig, useProgram, useUtils } from '@/hooks';

const Aggregates: React.FC = () => {
  const { id: memberId } = useParams<{ id: string }>();
  const { errorAlert } = useAlert();
  const { populateMemberAggregates } = useMember();
  const { getMemberPrograms, generateProgramDetails, getUserPermissions } = useMemberAccount();
  const { populateProgramPurses, populateProgramAggregates } = useProgram();
  const { getListViewConfig, getConfig, getChildConfig } = useUiConfig();
  const { getOverlayPermissions } = useUtils();
  const { openSidenav, setSidenavContent } = useSidenav();
  const [fetchQuery, setFetchQuery] = useState<any>({});
  const [sortOrder, setSortOrder] = useState<string>('asc');
  const [tabName, setTabName] = useState<string>('Aggregates');
  const [configurations, setConfigurations] = useState<any>({});
  const parentConfig = 'aggregates';

  // State
  const [config, setConfig] = useState<any>(null);
  const [formConfig, setFormConfig] = useState<any>('');
  const [programChoosen, setProgramChoosen] = useState<string>('');
  const [quickFilters, setQuickFilters] = useState<any[]>([]);
  const [currentFilter, setCurrentFilter] = useState<any>(null);
  const [ELEMENT_DATA, setELEMENT_DATA] = useState<any[]>([]);
  const [aggNames, setAggNames] = useState<string[]>([]);
  const [aggTypes, setAggTypes] = useState<string[]>([]);
  const [pursePolicies, setPursePolicies] = useState<any[]>([]);
  const [aggregatePolicies, setAggregatePolicies] = useState<any[]>([]);
  const [selectedAggName, setSelectedAggName] = useState<string>('');
  const [selectedAggType, setSelectedAggType] = useState<string>('');
  const [permissions, setPermissions] = useState<any>({});
  const [formRefKey, setFormRefKey] = useState<string>('');

  const aggMap: Record<string, string[]> = {
    Daily: ['day'],
    Weekly: ['year', 'week'],
    Monthly: ['year', 'month'],
    Quarterly: ['year', 'quarter'],
    HalfYearly: ['year', 'halfYear'],
    Yearly: ['year'],
    Lifetime: [],
  };

  const populateAggregatesFunc = useCallback(async () => {
    const metricName = selectedAggName;
    const aggType = selectedAggType;
    
    if (!metricName || !aggType) {
      return;
    }
    
    let params: any = {
      query: JSON.stringify({ memberId: memberId, metricName }),
    };
    
    if (aggMap[aggType] && aggMap[aggType].length) {
      let sortObj = aggMap[aggType].reduce((acc: any, val: string) => {
        acc[val] = -1;
        return acc;
      }, {});
      params['sort'] = JSON.stringify(sortObj);
    }

    try {
      const aggs = await populateMemberAggregates(params, aggType);
      console.log('aggs', aggs);
      setELEMENT_DATA(aggs || []);
    } catch (err: any) {
      const errMsg = err.errorMessage || `Error while fetching Member ${aggType} Aggregates`;
      errorAlert(errMsg);
      setELEMENT_DATA([]);
    }
  }, [selectedAggName, selectedAggType, memberId, populateMemberAggregates, errorAlert]);

  const applySorting = (items: string[], sortOrder: string): void => {
    items.sort();
    if (sortOrder === "desc") {
      items.reverse();
    }
  };

  const updateFiltersData = (name: string = '', updateFormData: boolean = false) => {
    const allPolicies = [...pursePolicies, ...aggregatePolicies];
    
    if (
      !allPolicies.length ||
      !allPolicies[0] ||
      !allPolicies[0].aggregateTypes ||
      !allPolicies[0].aggregateTypes.length
    ) {
      return;
    }
    
    if (updateFormData) {
      const names = allPolicies.map((p: any) => p.name);
      applySorting(names, sortOrder);
      setAggNames(names);
      const selectedPolicy = allPolicies.find((p: any) => p.name === names[0]);
      setAggTypes([...(selectedPolicy?.aggregateTypes || [])]);
      if (names.length > 0) {
        setSelectedAggName(names[0]);
      }
      if (selectedPolicy?.aggregateTypes?.length > 0) {
        setSelectedAggType(selectedPolicy.aggregateTypes[0]);
      }
    }
    
    if (name) {
      const policy = allPolicies.find((p: any) => p.name === name);
      if (policy) {
        const types = (policy.aggregateTypes || []).sort();
        setAggTypes(types);
        if (types.length > 0) {
          setSelectedAggType(types[0]);
        }
      }
    }
  };

  const fetchPursePolicies = useCallback(async (filter?: any) => {
    const filterToUse = filter || currentFilter;
    if (!filterToUse || !filterToUse.programIds) return;

    const params = {
      query: JSON.stringify(Object.assign({
        program: { $in: filterToUse.programIds },
        aggregates: { $exists: true, $not: { $size: 0 } },
      }, fetchQuery)),
      select: 'name,aggregates,group',
    };
    
    try {
      const programPurses = await populateProgramPurses(params);
      const pursePols: any[] = [];
      const uniqPolicies: string[] = [];
      
      programPurses.forEach((p: any) => {
        if (!uniqPolicies.includes(p.group || p.name)) {
          uniqPolicies.push(p.group || p.name);
          pursePols.push({
            name: p.group || p.name,
            aggregateTypes: p.aggregates,
          });
        }
      });
      
      setPursePolicies(pursePols);
    } catch (err: any) {
      const errMsg = err.errorMessage || 'Unable to fetch purse policies';
      errorAlert(errMsg);
      setPursePolicies([]);
    }
  }, [currentFilter, populateProgramPurses, errorAlert]);

  const fetchAggregatePolicies = useCallback(async (filter?: any) => {
    const filterToUse = filter || currentFilter;
    if (!filterToUse || !filterToUse.programIds) return;

    const params = {
      query: JSON.stringify(Object.assign({
        program: { $in: filterToUse.programIds },
      }, fetchQuery)),
      select: 'name,aggregateTypes',
    };
    
    try {
      const policies = await populateProgramAggregates(params);
      setAggregatePolicies(policies || []);
    } catch (err: any) {
      const errMsg = err.errorMessage || 'Unable to fetch aggregate policies';
      errorAlert(errMsg);
      setAggregatePolicies([]);
    }
  }, [currentFilter, populateProgramAggregates, errorAlert]);

  const populateFiltersData = useCallback(async (filter?: any) => {
    const filterToUse = filter || currentFilter;
    if (!filterToUse) return;

    setProgramChoosen(filterToUse.programName);
    await Promise.all([
      fetchAggregatePolicies(filterToUse),
      fetchPursePolicies(filterToUse),
    ]);
  }, [currentFilter, fetchAggregatePolicies, fetchPursePolicies]);

  const applyProgramFilter = useCallback(async (filter: any) => {
    const newFilter = JSON.parse(JSON.stringify(filter));
    setCurrentFilter(newFilter);
    await populateFiltersData(newFilter);
  }, [populateFiltersData]);

  // Handlers
  const handlers = {
    showAggColumn: useCallback((field: string) => {
      return (aggMap[selectedAggType] || []).includes(field);
    }, [selectedAggType]),

    populateAggregates: useCallback(() => {
      populateAggregatesFunc();
    }, [populateAggregatesFunc]),

    applyProgramFilter: applyProgramFilter
  };

  const fetchMemberInfo = async () => {
    try {
      let programs = getMemberPrograms();
      if (!programs.length) {
        const result = await generateProgramDetails(memberId!);
        programs = result.programs || [];
      }
      
      const convertedPrograms = programs.map((program: any) => ({
        ...program,
        currentPage: 'aggregates'
      }));
      setQuickFilters(convertedPrograms);
      
      // Find and set active filter directly from programs array
      convertedPrograms.forEach((filter: any) => {
        if (filter.active) {
          const activeFilter = JSON.parse(JSON.stringify(filter));
          setCurrentFilter(activeFilter);
          populateFiltersData(activeFilter);
        }
      });
    } catch (err) {
      console.error('Error fetching member info:', err);
    }
  };

  const openSideNav = (formRefKey: string) => {
    setFormRefKey(formRefKey);
    setSidenavContent(
      <DynamicForm
        refKey={formRefKey}
        memberId={memberId}
        currentFilter={currentFilter}
        handlers={handlers}
        parentConfig={parentConfig}
      />
    );
    openSidenav();
  };

  const hasPermissions = (permName: any, permValue: any): boolean => {
    console.log('permissions', permissions, permName, permValue)
    return permissions && permissions[permName] && permissions[permName][permValue] ? true : false;
  };

  // Effects
  useEffect(() => {
    const initializeComponent = async () => {
      if (!memberId) return;

      try {
        const configData = await getListViewConfig('aggregates');
        const aggregatesConfig = await getConfig('aggregates') || {};
        setSortOrder(aggregatesConfig['policyDWSortOrder'] || 'asc');
        const formConfigData = aggregatesConfig['aggregates-form'] || {};
        setFormConfig(Object.keys(formConfigData).length ? formConfigData : '');
        const configs = await getChildConfig('configurations', 'aggregates') || {};
        setConfigurations(configs);
        setTabName(configs.tabName || 'Aggregates');
        setFetchQuery(aggregatesConfig['fetch-query'] || {});
        
        setConfig(configData);
        
        await fetchMemberInfo();
        
        const memberActPrefs = (await getOverlayPermissions(memberId)) || {};
        const perms = await getUserPermissions();
        const combinedPerms = { ...perms, ...memberActPrefs };
        
        setPermissions({
          activity: combinedPerms['Activity'] || {},
          aggregatesBtn: combinedPerms['MCP_ACT_Adjust_Aggregates'] || {},
        });
      } catch (err) {
        console.error('Error fetching main config:', err);
      }
    };

    initializeComponent();
  }, [memberId]);

  useEffect(() => {
    if (selectedAggName && selectedAggType) {
      populateAggregatesFunc();
    }
  }, [selectedAggName, selectedAggType, populateAggregatesFunc]);

  useEffect(() => {
    if (selectedAggName) {
      updateFiltersData(selectedAggName, false);
    }
  }, [selectedAggName]);

  // Update filters when policies are fetched
  useEffect(() => {
    if (pursePolicies.length > 0 || aggregatePolicies.length > 0) {
      updateFiltersData('', true);
    }
  }, [pursePolicies, aggregatePolicies]);

  if (!config) {
    return null;
  }

  return (
    <Box>
      <Banner memberId={memberId} name="aggregates" />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: '17px' }}>
        <Typography {...({ variant: "title-large", sx: { m: 0 } } as any)} className="host-large-title">
          {tabName}
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Box sx={{ minWidth: 200 }}>
              <Select
                id="aggregate-name-select"
                label="Aggregate Name"
                value={selectedAggName}
                multiple={false}
                onChange={(value) => setSelectedAggName(value as string)}
                options={aggNames.map((aggName) => ({
                  value: aggName,
                  label: aggName
                }))}
              />
            </Box>
            
            <Box sx={{ minWidth: 200 }}>
              <Select
                id="aggregate-type-select"
                label="Aggregate Type"
                value={selectedAggType}
                onChange={(value) => setSelectedAggType(value as string)}
                options={aggTypes.map((aggType) => ({
                  value: aggType,
                  label: aggType
                }))}
              />
            </Box>
          </Box>
          
          {hasPermissions('aggregatesBtn', 'update') && permissions && permissions.activity && permissions.activity.create && formConfig && (
            <span className='mt-[20px]'>
            <Button
              variant="filled"
              color="primary"
              onClick={() => openSideNav('aggregates-form')}
              startIcon={<AddCircleIcon />}
            >
              Adjust Aggregate
            </Button></span>
          )}
        </Box>
      </Box>
      
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <DynamicTable
          rows={ELEMENT_DATA}
          config={config}
          handlers={handlers}
          quickFilters={quickFilters}
          currentProgram={programChoosen}
          parentConfig={parentConfig}
        />
      </Box>
    </Box>
  );
};

export default Aggregates;
