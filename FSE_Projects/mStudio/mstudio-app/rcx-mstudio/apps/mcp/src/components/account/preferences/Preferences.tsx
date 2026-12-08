import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { CheckBoxOutlined as CheckBoxIcon } from '@mui/icons-material';
import { useSidenav } from '../../../contexts/SidenavContext';
import DialogBox from '../../../shared/layout/dialog-box/DialogBox';
import DynamicTable from '../../../shared/layout/dynamic-table/DynamicTable';
import DynamicForm from '../../../shared/layout/dynamic-form/DynamicForm';
import Banner from '../../../shared/layout/banner/Banner';
import moment from 'moment';
import { useMemberAccount, useMember, useUiConfig, useAlert, useUtils, useAuth } from '@/hooks';
import { Box, Typography, Button } from '@lm-org/rds';

const Preferences: React.FC = () => {
  const { id: memberId } = useParams<{ id: string }>();
  const [ELEMENT_DATA, setELEMENT_DATA] = useState<any[]>([]);
  const [programChoosen, setProgramChoosen] = useState<string>('');
  const [currentFilter, setCurrentFilter] = useState<any>(null);
  const [quickFilters, setQuickFilters] = useState<any[]>([]);
  const [config, setConfig] = useState<any>(null);
  const [fetchQuery, setFetchQuery] = useState<any>({});
  const [showOnlyCurrMemDetails, setShowOnlyCurrMemDetails] = useState<boolean>(false);
  const [formRefKey, setFormRefKey] = useState<string>('');
  const [data, setData] = useState<any>({});
  const [label, setLabel] = useState<string>('');
  const [enumLabels, setEnumLabels] = useState<Record<string, string>>({});
  const [permissions, setPermissions] = useState<any>({});
  const [configKeys, setConfigKeys] = useState<string[]>([]);
  const [preferencesConfig, setPreferencesConfig] = useState<any>({});
  const [addPreferenceConfig, setAddPreferenceConfig] = useState<any>({});
  const [tabName, setTabName] = useState<string>('Preferences');
  const [configurations, setConfigurations] = useState<any>({});
  const [preferenceId, setPreferenceId] = useState<any>(null);
  const parentConfig = 'preferences';

  const { getMemberPrograms, generateProgramDetails, getUserPermissions, getActiveMemberLoyaltyID } = useMemberAccount();
  const { getListViewConfig, getConfig, getConfigKeys, getChildConfig } = useUiConfig();
  const { populatePreferences, getEnums, memberActivity, addPreferences, updateMemberPreference } = useMember();
  const { errorAlert, successAlert } = useAlert();
  const { openSidenav, setSidenavContent, closeSidenav } = useSidenav();
  const { getUser } = useAuth();
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogData, setDialogData] = useState<any>(null)

  useEffect(() => {
    const initialize = async () => {
      const listConfig = await getListViewConfig('preferences');
      setConfig(listConfig);
      const keys = getConfigKeys() || [];
      setConfigKeys(keys);
      const prefsConfig = await getConfig('preferences') || {};
      setPreferencesConfig(prefsConfig);
      const configs = await getChildConfig('configurations', 'preferences') || {};
      setConfigurations(configs);
      setTabName(configs.tabName || 'Preferences');
      const addPrefConfig = await getChildConfig('preferences', 'add-preference') || {};
      setAddPreferenceConfig(addPrefConfig);
      setLabel(prefsConfig.label || 'Preferences');
      setFetchQuery(prefsConfig['fetch-query'] || {});
      setShowOnlyCurrMemDetails(prefsConfig.showOnlyCurrMemDetails || false);

      await fetchEnumLabels();
      await getMemberPermissions();

      if (memberId) {
        await fetchMemberinfo();
      }
    };

    initialize();
  }, [memberId]);

  const getMemberPermissions = async () => {
    const perms = await getUserPermissions();
    setPermissions({
      actMemberPreference: perms['MCP_ACT_Member_Preference'] || {},
      memberPreference: perms['MemberPreference'] || {}
    });
  };

  const hasConfig = (ref: string): boolean => {
    return preferencesConfig[ref] ? true : false;
  };

  const hasPermissions = (permName: string, permValue: string): boolean => {
    return permissions && permissions[permName] && permissions[permName][permValue] ? true : false;
  };

  const fetchMemberinfo = async (): Promise<any> => {
    let programs = getMemberPrograms();
    if (!programs.length) {
      const programDtls = await generateProgramDetails(memberId!);
      programs = getMemberPrograms();
      programs = (programs.length ? programs : programDtls?.programs) || [];
    }
    setQuickFilters(programs);

    programs = programs.map((e: any) => ({ ...e, currentPage: 'preferences' }));
    let activeFilter: any = programs.find((e: any) => e.active);
    if (activeFilter) {
      setCurrentFilter(activeFilter);
    }
  };

  const populatePreferencesData = useCallback(async () => {
    if (!currentFilter) return;

    let filter = currentFilter;
    setProgramChoosen(filter.programName);
    let memberIds: string[] = [];

    if (showOnlyCurrMemDetails) {
      memberIds.push(memberId!);
    } else if (Array.isArray(filter.memberIds[0])) {
      filter.memberIds.forEach((ele: string[]) => {
        memberIds = memberIds.concat(ele);
      });
    }

    let params = {
      query: JSON.stringify(Object.assign({
        memberId: { $in: memberIds },
        category: { $nin: ["T&C"] }
      }, fetchQuery)),
      sort: JSON.stringify({ createdAt: -1 })
    };

    try {
      const preferences = await populatePreferences(params);
      setELEMENT_DATA(preferences);
    } catch (err: any) {
      const errMsg = err.errorMessage || 'Error while fetching member preferences';
      errorAlert(errMsg);
    }
  }, [currentFilter, showOnlyCurrMemDetails, memberId, fetchQuery, populatePreferences, errorAlert]);

  useEffect(() => {
    if (currentFilter) {
      populatePreferencesData();
    }
  }, [currentFilter, populatePreferencesData]);

  const applyProgramFilter = (filter: any): void => {
    setCurrentFilter(JSON.parse(JSON.stringify(filter)));
  };

  const fetchEnumLabels = async (): Promise<void> => {
    try {
      const enums = await getEnums({
        query: JSON.stringify({
          type: "MemberPreferenceName",
          lang: "en",
          context: "showInMCP"
        })
      });
      const labels = Object.fromEntries(
        enums.map((item: any) => [item.value, item.label])
      );
      setEnumLabels(labels);
    } catch (err: any) {
      const errMsg = err.errorMessage || 'Error while fetching enum values';
      errorAlert(errMsg);
    }
  };

  const openSideNav = (refKey: string, data: any = {}) => {
    console.log('Preferences - openSideNav', refKey, data);
    setFormRefKey(refKey || '');
    setData(data || {});
    setSidenavContent(
      <DynamicForm
        refKey={refKey}
        currentFilter={currentFilter}
        record={data}
        memberId={memberId}
        handlers={handlers}
        parentConfig={parentConfig}
      />
    );
    openSidenav();
  };

  const showRemovePreferenceConfirm = async (preference: any) => {
    if (!preference || !preference._id) {
      return;
    }
    const removePreferenceOptions = config && config['remove-preference'];
    const confirmDialogOptions = removePreferenceOptions['confirm-dialog'];
    setDialogData({
      title: confirmDialogOptions.header,
      data: confirmDialogOptions.message + "'" + (enumLabels[preference.name] || preference.name) + "' " + (label === 'Interests' ? 'interest?' : 'preference?'),
      enableBtn: true,
      confirmParam: { ...preference, template: removePreferenceOptions.template, extTxnPrefix: removePreferenceOptions.extTxnPrefix, successMessage: removePreferenceOptions.successMessage }
    });
    setDialogOpen(true);
  };

  const removePreference = async (options: any) => {
    try {
      const currentDate = moment(new Date()).format('YYYY-MM-DDTHH:mm:ss.SSS');
      const loyaltyID = getActiveMemberLoyaltyID();

      const activityPayload = {
        ...options.template,
        couponCode: options.name,
        date: currentDate,
        externalTxnId: options.extTxnPrefix + getUser('_id') + '-' + currentDate,
        loyaltyID: loyaltyID
      };

      await memberActivity(activityPayload);
      successAlert(options.successMessage);
      setELEMENT_DATA(prev => prev.filter(item => item._id !== options._id));
      setDialogOpen(false);
    } catch (error: any) {
      errorAlert(error.errorMessage || options.errorMessage || 'Error while removing preference');
    }
  };

  const isPreferenceRemovable = (cfg: any, data: any): boolean => {
    return cfg.isRemove && hasPermissions('actMemberPreference', 'delete')
      && Object.keys(enumLabels).includes(data.name);
  };

  const filterMemberPreference = (data: any[]) => {
    return data.filter((preference: any) => !ELEMENT_DATA.find((x: any) => x.name === preference.value));
  };

  const addPreference = async (data: any) => {
    await addPreferences(data);
    return populatePreferencesData();
  };

  const showEditPreference = (preference: any) => {
    if (!preference || !preference._id) {
      return;
    }
    setPreferenceId(preference._id);
    openSideNav('edit-preference', preference);
  };

  const editPreference = async (preferenceDetails: any): Promise<void> => {
    const { value, optedInDate, expirationDate } = preferenceDetails;
    const params = {
      value: value,
      optedInDate: optedInDate,
      expirationDate: expirationDate
    };
    await updateMemberPreference(params, preferenceId);
    return populatePreferencesData();
  };

  const handlers = {
    applyProgramFilter,
    populatePreferences: populatePreferencesData,
    fetchEnumLabels,
    isPreferenceRemovable,
    showRemovePreferenceConfirm,
    confirmAction: removePreference,
    filterMemberPreference,
    addPreference,
    showEditPreference,
    editPreference
  };

  return (
    <Box>
      <Banner memberId={memberId} name="preferences" />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: '17px' }}>
        <Typography {...({ variant: "title-large", sx: { m: 0 } } as any)} className="host-large-title">{tabName}</Typography>
        <Box sx={{ display: 'flex', mr: 2 }}>
          {hasPermissions('actMemberPreference', 'create') && hasConfig('add-preference') && config && config.showAddPreference && (
            <Button
              variant="filled"
              color="primary"
              startIcon={<CheckBoxIcon />}
              onClick={() => openSideNav('add-preference')}
            >
              {addPreferenceConfig.title || 'Add Preference'}
            </Button>
          )}
        </Box>
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {config && (
          <DynamicTable
            rows={ELEMENT_DATA}
            config={config}
            handlers={handlers}
            quickFilters={quickFilters}
            currentFilters={currentFilter}
            currentProgram={programChoosen}
            permissions={permissions}
            parentConfig={parentConfig}
          />
        )}
      </Box>
      <DialogBox
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        handlers={handlers}
        header={dialogData?.title}
        rows={dialogData?.rows}
        viewType={dialogData?.viewType}
        configName={dialogData?.configName}
        data={dialogData}
      />
    </Box>
  );
};

export default Preferences;