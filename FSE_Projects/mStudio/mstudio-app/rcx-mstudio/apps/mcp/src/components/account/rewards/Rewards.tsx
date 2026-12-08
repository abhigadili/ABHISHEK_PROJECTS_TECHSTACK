import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { Box, Typography, Button } from '@lm-org/rds';
import { Select } from '@lm-org/rds';
import moment from 'moment';
import _ from 'lodash';
import { useSidenav } from '../../../contexts/SidenavContext';
import DynamicTable from '../../../shared/layout/dynamic-table/DynamicTable';
import DynamicForm from '../../../shared/layout/dynamic-form/DynamicForm';
import DateRange from '../../../shared/layout/date-range/DateRange';
import DialogBox from '../../../shared/layout/dialog-box/DialogBox';
import Banner from '../../../shared/layout/banner/Banner';
import { useMemberAccount, useMember, useUiConfig, useAlert, useUtils, useAuth } from '@/hooks';

const Rewards: React.FC = () => {
  const { id: memberId } = useParams<{ id: string }>();
  const [elementData, setElementData] = useState<any[]>([]);
  const [rewardTypes, setRewardTypes] = useState<any>({});
  const [rewardsTypeLabel, setRewardsTypeLabel] = useState<string>('Reward Type');
  const [programChoosen, setProgramChoosen] = useState<string>('');
  const [currentFilter, setCurrentFilter] = useState<any>(null);
  const [quickFilters, setQuickFilters] = useState<any[]>([]);
  const [config, setConfig] = useState<any>(null);
  const [permissions, setPermissions] = useState<any>({});
  const [fromDate, setFromDate] = useState<any>(moment().subtract(30, 'days').startOf('day'));
  const [toDate, setToDate] = useState<any>(moment().endOf('day'));
  const [selectedRewardFilter, setSelectedRewardFilter] = useState<string>('Active');
  const [allRewards, setAllRewards] = useState<any[]>([]);
  const [formRefKey, setFormRefKey] = useState<string>('');
  const [selectedInput, setSelectedInput] = useState<any>({});
  const [confirmDialogOpen, setConfirmDialogOpen] = useState<boolean>(false);
  const [configKeys, setConfigKeys] = useState<string[]>([]);
  const [sideNavEvent, setSideNavEvent] = useState<any>(null);
  const wasOpenRef = useRef(false);

  const { getMemberPrograms, generateProgramDetails, getUserPermissions, fetchLoyaltyInfoAsync } = useMemberAccount();
  const { getListViewConfig, getConfigKeys, getChildConfig, getConfig } = useUiConfig();
  const { populateRewards, memberActivity } = useMember();
  const { errorAlert, successAlert, closeAlert } = useAlert();
  const { openSidenav, setSidenavContent, isOpen } = useSidenav();
  const { getOverlayPermissions } = useUtils();
  const { getUser, getServerInfo } = useAuth();
  const [rewardsConfig, setRewardsConfig] = useState<any>({});
  const [tabName, setTabName] = useState<string>('Rewards');
  const [configurations, setConfigurations] = useState<any>({});
  const parentConfig = 'rewards';


  // Add initializeConfig method
  const initializeConfig = async () => {
    const listConfig = await getListViewConfig('rewards');
    setConfig(listConfig);
    const keys = getConfigKeys() || [];
    setConfigKeys(keys);
    const rewConfig = await getConfig('rewards') || {};
    setRewardsConfig(rewConfig);
    const configs = await getChildConfig('configurations', 'rewards') || {};
    setConfigurations(configs);
    setTabName(configs.tabName || 'Rewards');
    setRewardTypes(listConfig.rewardTypes || {});
    if (listConfig && listConfig.rewardsTypeLabel) {
      setRewardsTypeLabel(listConfig.rewardsTypeLabel);
    }
  };

  // Add hasConfig helper method
  const hasConfig = (ref: string): boolean => {
    return (configKeys || []).includes(ref);
  };

  // Add hasPermissions helper method
  const hasPermissions = (permName: any, permValue: any): boolean => {
    return permissions && permissions[permName] && permissions[permName][permValue] ? true : false;
  };

  // Add openSideNav method
  const openSideNav = (refKey: string) => {
    setFormRefKey(refKey || '');
    setSidenavContent(
      <DynamicForm
        refKey={refKey}
        record={selectedInput}
        currentFilter={currentFilter}
        memberId={memberId}
        handlers={handlers}
        parentConfig={parentConfig}
      />
    );
    openSidenav();
  };

  useEffect(() => {
    const initialize = async () => {
      setFromDate(moment().subtract(30, 'days').startOf('day'));
      setToDate(moment().endOf('day'));
      await initializeConfig();
      const listConfig = await getListViewConfig('rewards');
      const defaultRewardFilter = listConfig?.defaultRewardFilter || 'Active';
      setSelectedRewardFilter(defaultRewardFilter);

      if (memberId) {
        await fetchMemberinfo();
        const memberActPrefs = (await getOverlayPermissions(memberId)) || {};
        const perms = await getUserPermissions();
        const mergedPerms = { ...perms, ...memberActPrefs };
        setPermissions({
          activity: mergedPerms['Activity'] || {},
          mcpActAddReward: mergedPerms['MCP_ACT_Add_Reward'] || {},
          voidActive: mergedPerms['MCP_ACT_Void_Active_Reward'] || {},
          voidRedeemed: mergedPerms['MCP_ACT_Void_Redeemed_Reward'] || {},
          issueComp: mergedPerms['MCP_ACT_Issue_Comp'] || {}
        });
      }
    };

    initialize();
  }, [memberId]);

  useEffect(() => {
    if (selectedRewardFilter && allRewards.length) {
      applyFilter(selectedRewardFilter);
    }
  }, [selectedRewardFilter, allRewards]);

  useEffect(() => {
    if (currentFilter && fromDate && toDate) {
      populateRewardsData();
    }
  }, [currentFilter, fromDate, toDate]);

  // Add date validation effect
  useEffect(() => {
    if (!fromDate || !toDate) {
      errorAlert('Please select Date range');
      setElementData([]);
      updateRewardsTable([]);
    } else {
      closeAlert();
      if (currentFilter && fromDate && toDate) {
        populateRewardsData();
      }
    }
  }, [fromDate, toDate]);


  // Add sidenav event subscription effect
  useEffect(() => {
    if (wasOpenRef.current && !isOpen && currentFilter && memberId) {
      // Refresh data when sidenav closes (after adding reward)
      const timeoutId = setTimeout(() => {
        populateRewardsData();
      }, 1000);
      wasOpenRef.current = false;
      return () => clearTimeout(timeoutId);
    }
    if (isOpen) {
      wasOpenRef.current = true;
    }
  }, [isOpen]);

  const fetchMemberinfo = async (): Promise<any> => {
    let programs = getMemberPrograms();
    if (!programs.length) {
      const programDtls = await generateProgramDetails(memberId!);
      programs = getMemberPrograms();
      programs = (programs.length ? programs : programDtls?.programs) || [];
    }
    setQuickFilters(programs);
    programs = programs.map((e: any) => ({ ...e, currentPage: 'rewards' }));
    let activeFilter: any = programs.find((e: any) => e.active);
    if (activeFilter) {
      setCurrentFilter(activeFilter);
    }
    await initializeConfig();
  };

  const applyFilter = (filterValue: string, dataCopy: any[] = allRewards, tableUpdate: boolean = false) => {
    if (filterValue === 'All') {
      if (tableUpdate) {
        return dataCopy;
      }
      setElementData(dataCopy);
      return;
    }
    let data = dataCopy.filter((eachRow: any) => {
      if (eachRow.status.trim().toLowerCase().includes(filterValue.trim().toLowerCase())) {
        return eachRow;
      }
      return false;
    });
    if (tableUpdate) {
      return data;
    }
    setElementData(data);
  };

  const canShowAddRewardButton = (): boolean => {
    const addRewardConfig = rewardsConfig['add-reward'];
    // If config explicitly defines mcpActAddReward permission, check ONLY that
    if (addRewardConfig?.permissions?.mcpActAddReward) {
      return hasPermissions('mcpActAddReward', 'update');
    }
    // For all other configs, issueComp (original behavior)
    return hasPermissions('issueComp', 'update');
  };

  const applyProgramFilter = (filter: any) => {
    setCurrentFilter(JSON.parse(JSON.stringify(filter)));
  };

  const populateRewardsData = async (dateFilter: any = null) => {
    if (!currentFilter) return;

    let filter = currentFilter;
    setProgramChoosen(filter.programName);
    let memberIds: string[] = [];
    if (Array.isArray(filter.memberIds[0])) {
      filter.memberIds.forEach((ele: string[]) => {
        memberIds = memberIds.concat(ele);
      });
    }

    let allRewardsData: any[] = [];
    let memberRewards: any[] = [];
    let params = {
      populate: JSON.stringify([{ path: "policyId", select: { name: 1, ext: 1, program: 1 } }]),
      sort: '{"name":1}',
      query: JSON.stringify({
        member: { $in: [...memberIds] },
        effectiveDate: {
          $gte: moment(dateFilter && dateFilter.fromDate || fromDate).startOf('day').toISOString(),
          $lte: moment(dateFilter && dateFilter.toDate || toDate).endOf('day').toISOString()
        }
      })
    };
    Object.assign(params, (config && config.queryOptions) || {});
    try {
      memberRewards = await populateRewards(params);
    } catch (error: any) {
      memberRewards = [];
      error.errorMessage = error.errorMessage || 'Unable to fetch rewards';
      errorAlert(error.errorMessage);
    }
    if (memberRewards && memberRewards.length) {
      allRewardsData = allRewardsData.concat(memberRewards);
    }

    let data = allRewardsData.map((c: any) => {
      if (c.isCancelled) {
        c.status = rewardTypes['Cancelled'];
      } else if (c.usesLeft === 0) {
        c.status = rewardTypes['Redeemed'];
      } else if (c.expiresOn && new Date(c.expiresOn) < new Date()) {
        c.status = rewardTypes['Expired'];
      } else if (c.expiresOn && new Date(c.expiresOn) > new Date() && c.usesLeft > 0) {
        c.status = rewardTypes['Active'];
      }
      if (config && config.showBasedOnExtStatus && c.ext && c.ext.status) {
        if (c.ext.status === 'V') {
          c.status = rewardTypes['Cancelled'];
        } else if (c.ext.status === 'X') {
          c.status = rewardTypes['Expired'];
        }
      }
      if (c.redemptionDate) {
        c.redeemValue = c.ext && c.ext.amount;
      } else {
        c.redeemValue = "";
      }
      return c;
    });

    if (dateFilter && dateFilter.fromDate) {
      return applyFilter(selectedRewardFilter, data, true);
    }
    updateRewardsTable(data);
    applyFilter(selectedRewardFilter, data);
  };



  const updateRewardsTable = (data: any[]) => {
    setElementData(data);
    setAllRewards(data);
  };

  const voidReward = (data: any, action: any) => {
    setSelectedInput(data);
    setFormRefKey(action && action.ref ? action.ref : '');
    if (action.postActivity) {
      const confirmDialogOptions = config && config['void-reward'] &&
        config['void-reward']['confirm-dialog'];
      setConfirmDialogOpen(true);
    } else {
      setSidenavContent(
        <DynamicForm
          refKey={action.ref}
          record={data}
          currentFilter={currentFilter}
          memberId={memberId}
          handlers={handlers}
          parentConfig={parentConfig}
        />
      );
      openSidenav();
    }
  };

  // Update replaceExpression to use replaceAll
  const replaceExpression = (expression: string, row: any): string => {
    if (!expression.includes('{{') || !expression.includes('}}')) {
      return expression;
    }
    let replaceString = expression.substring(expression.indexOf('{{') + 2, expression.indexOf('}}'));
    return replaceExpression(expression.replaceAll(`{{${replaceString}}}`, _.get(row, replaceString.trim())), row);
  };

  const getExpressionValue = (expression: string, row: any) => {
    if (expression && expression.startsWith("{{")) {
      // eslint-disable-next-line no-eval
      return eval(replaceExpression(expression, row));
    }
    return expression;
  };

  const confirmVoidReward = async () => {
    let loyaltyInfo = await fetchLoyaltyInfoAsync(selectedInput.member);
    let loyaltyID = loyaltyInfo.loyaltyID || loyaltyInfo.altID;
    const currentDate = moment(new Date()).format('YYYY-MM-DDTHH:mm:ss.SSS');
    let activity = Object.assign({}, config && config['void-reward'] &&
      config['void-reward']['activity-template'], {
      loyaltyID: loyaltyID,
      type: getExpressionValue(config['void-reward']['activity-template']['type'], selectedInput),
      date: currentDate,
      couponCode: selectedInput[getExpressionValue(config['void-reward']['activity-template']['couponCode'], selectedInput)] || selectedInput.activity,
      externalTxnId: 'mcpVoidCoupon-' + getUser('_id') + '-' + currentDate,
    });
    try {
      await memberActivity(activity);
      setTimeout(() => {
        populateRewardsData();
      }, 1000);
      successAlert(config && config['void-reward'] &&
        config['void-reward'].successMessage || 'Request Processed Successfully');
    } catch (err: any) {
      errorAlert(config && config['void-reward'] &&
        config['void-reward'].errorMessage || 'Unable to process the request');
    }
    setConfirmDialogOpen(false);
  };

  const populateData = (data: any) => {
    setFromDate(data.fromDate);
    setToDate(data.toDate);
  };

  const updateData = () => {
    updateRewardsTable([]);
  };

  const handlers = {
    applyProgramFilter,
    voidReward,
    populateRewards: populateRewardsData
  };

  return (
    <Box>
      <Banner memberId={memberId} name="rewards" />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: '17px' }}>
        <Typography variant="title-large" as="h3" className="host-large-title">{tabName}</Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
          <Box sx={{ minWidth: 160 }}>
            <Select
              id="select-reward-type"
              label={rewardsTypeLabel}
              value={selectedRewardFilter}
              onChange={(value) => setSelectedRewardFilter(value as string)}
              options={Object.entries(rewardTypes).map(([key, value]: [string, any]) => ({
                value: value,
                label: value
              }))}
            />
          </Box>
          <DateRange
            onPopulateData={populateData}
            onUpdateTable={updateData}
          />
          {hasConfig('add-reward') && canShowAddRewardButton() && hasPermissions('activity', 'create') && (
            <span className='mt-[20px]'>
            <Button
              variant="filled"
              color="primary"
              onClick={() => openSideNav('add-reward')}
              startIcon={<span className="mdi mdi-plus-circle mdi-18px"></span>}
            >
              Add Reward
            </Button></span>
          )}
        </Box>
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {config && (
          <DynamicTable
            rows={elementData}
            permissions={permissions}
            config={config}
            handlers={handlers}
            quickFilters={quickFilters}
            currentProgram={programChoosen}
            customCSVDownload={{ fetchFrom: 'populateRewards', fromDate, toDate }}
            parentConfig={parentConfig}
          />
        )}
      </Box>

      <DialogBox
        open={confirmDialogOpen}
        onClose={() => setConfirmDialogOpen(false)}
        viewType="alert"
        header={config && config['void-reward'] && config['void-reward']['confirm-dialog']?.header}
        data={config && config['void-reward'] && config['void-reward']['confirm-dialog']?.message + selectedInput.name + "?"}
        enableOkBtn={true}
        config={config && config['void-reward'] && config['void-reward']['confirm-dialog']}
        handlers={{ confirmAction: confirmVoidReward }}
        class="cnfrm-area"
      />
    </Box>
  );
};

export default Rewards;

