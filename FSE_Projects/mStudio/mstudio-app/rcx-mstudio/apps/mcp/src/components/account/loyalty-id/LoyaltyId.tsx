import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box,
  Typography,
  Button
} from '@lm-org/rds';
import Banner from '../../../shared/layout/banner/Banner';
import DynamicTable from '../../../shared/layout/dynamic-table/DynamicTable';
import DynamicForm from '../../../shared/layout/dynamic-form/DynamicForm';
import { useAlert, useMember, useUiConfig, useMiddleware, useMemberAccount, useAuth, useUtils, useSidenav } from '@/hooks';
import * as lodash from 'lodash';
import DialogBox from '@/shared/layout/dialog-box';

const LoyaltyId: React.FC = () => {
  const { id: memberId } = useParams<{ id: string }>();
  
  // State
  const [data, setData] = useState<any[]>([]);
  const [config, setConfig] = useState<any>(null);
  const [memberData, setMemberData] = useState<any>(null);
  const [permissions, setPermissions] = useState<any>({});
  const [formRefKey, setFormRefKey] = useState<string>('');
  const [showSideNav, setShowSideNav] = useState<boolean>(false);
  const [isInitialized, setIsInitialized] = useState<boolean>(false);
  const [configurations, setConfigurations] = useState<any>({});
  const [tabName, setTabName] = useState<string>('Loyalty ID');
  const [loyaltyIdConfig, setLoyaltyIdConfig] = useState<any>({});
  const [parentConfig] = useState<string>('loyalty-id');
  const [dialogOpen, setDialogOpen] = useState<boolean>(false);
  const [dialogConfig, setDialogConfig] = useState<any>(null);
  
  // Refs to store stable references
  const configRef = useRef<any>(null);
  const initializationRef = useRef<boolean>(false);
  
  // Hooks
  const { generateProgramDetails, getActiveMemberInfo, userPermissions, getUserPermissions } = useMemberAccount();
  const { getListViewConfig, getConfig, getChildConfig } = useUiConfig();
  const { populateLoyaltyIds, addLoyaltyId, updateLoyaltyId } = useMember();
  const { getFastLink } = useMiddleware();
  const { errorAlert, successAlert } = useAlert();
  const { getOverlayPermissions } = useUtils();
  const { open: openSidenav, close: closeSidenav } = useSidenav();
  const { getUser } = useAuth();

  const fetchLoyaltyData = async (memberIdValue?: string, configToUse?: any) => {
    console.log('LID - fetchLoyaltyData', memberIdValue, configToUse, data);
    const targetMemberId = memberIdValue || memberId;
    const activeConfig = configToUse || configRef.current;
    
    if (!targetMemberId || !activeConfig) return;
    
    let params: any = {};
    params['query'] = JSON.stringify(Object.assign({
      memberId: targetMemberId
    }, activeConfig?.filterQuery || {}));
    
    try {
      let datas = await populateLoyaltyIds(params);
      let lIds = datas.map((x: any) => x.loyaltyId);
      
      // Handle fastLink data with proper immutable updates
      if (activeConfig?.getFastLink && lIds.length) {
        let fastLinkDatas = await getFastLink(lIds);
        if (Array.isArray(fastLinkDatas) && fastLinkDatas.length) {
          let fastLinkLids = fastLinkDatas.map((x: any) => x.loyaltyId);
          
          // Create new objects instead of mutating
          datas = datas.map((data: any) => ({
            ...data,
            fastLink: fastLinkLids.includes(data.loyaltyId) ? 'Yes' : data.fastLink
          }));
        }
      }
      
      setData(datas);
      
    } catch (err: any) {
      errorAlert(err.errorMessage || 'Unable to fetch the loyaltyIds');
      setData([]); // Clear data on error
    }
  };

  const fetchMemberInfo = async () => {
    if (!memberId) return;
    
    try {
      await generateProgramDetails(memberId);
      const memberInfo = getActiveMemberInfo();
      setMemberData(memberInfo);
    } catch (error) {
      errorAlert('Failed to fetch member information');
    }
  };

  // Handler functions
  const addLoyaltyIdHandler = async (data: any) => {
    try {
      let query = '';
      if (data.hasOwnProperty('assignCard')) {
        query += `assignCard=${data.assignCard}`;
      }
      const payload = {
        ...(lodash.omit(data, ['assignCard'])),
        memberId: memberId
      };
      await addLoyaltyId(payload, query);
      await fetchLoyaltyData(memberId);
      closeSidenav();
      setShowSideNav(false);
      successAlert('LoyaltyId added successfully');
    } catch (err: any) {
      errorAlert(err.errorMessage || 'Failed to add loyaltyId');
    }
  };

  const canDispDisableBtn = (cfg: any, data: any) => {
    return data.status !== 'Inactive';
  };

  const disableLoyaltyId = async (data: any) => {
    try {
      await updateLoyaltyId({ status: 'Inactive' }, data._id);
      await fetchLoyaltyData();
      successAlert('LoyaltyId is disabled successfully');
    } catch (err: any) {
      errorAlert(err.message || 'Error disabling loyaltyId');
    }
  };

  const openSideNav = async (formRefKeyParam?: string) => {
    if (memberId) {
      await generateProgramDetails(memberId);
      setFormRefKey(formRefKeyParam || '');
      const formConfig = await getChildConfig(parentConfig, formRefKeyParam || '');
      if (formConfig?.form?.length) {
        setShowSideNav(true);
      } else {
        // Show dialog instead
        setDialogConfig({
          header: formConfig.header,
          data: formConfig.message,
          viewType: formConfig.viewType,
          enableBtn: true,
          config: formConfig,
          confirmParam: formConfig.template,
          class: 'cnfrm-area'
        });
        setDialogOpen(true);
      }
    }
  };

  const hasConfig = (ref: string): boolean => {
    return loyaltyIdConfig[ref] ? true : false;
  };

  const handlers = {
    addLoyaltyId: addLoyaltyIdHandler,
    loyaltyId: fetchLoyaltyData,
    canDispDisableBtn: canDispDisableBtn,
    disableLoyaltyId: disableLoyaltyId,
    hasConfig: hasConfig
  };

  // Single useEffect for initialization
  useEffect(() => {
    // Prevent double initialization in React StrictMode
    if (initializationRef.current || !memberId) return;
    initializationRef.current = true;

    const initializeComponent = async () => {
      try {
        await fetchMemberInfo();

        const listConfig = await getListViewConfig('loyalty-id');
        const configs = await getChildConfig('loyalty-id', 'configurations') || {};
        setConfigurations(configs);
        setTabName(configs.tabName || 'Loyalty ID');
        const loyaltyIdCfg = await getConfig('loyalty-id') || {};
        setLoyaltyIdConfig(loyaltyIdCfg);
        const mergedConfig = {
          ...listConfig,
          filterQuery: loyaltyIdCfg['filter-query'] || {}
        };
        
        configRef.current = mergedConfig;
        setConfig(mergedConfig);
        
        // Step 3: Get overlay permissions
        const memberActPrefs = (await getOverlayPermissions(memberId)) || {};
        
        // Step 4: Get user permissions
        const userPerms = await getUserPermissions();
        const mergedParams = { ...userPerms, ...memberActPrefs };
        setPermissions({
          loyaltyId: mergedParams['LoyaltyID'] || {},
          mcpLoyaltyId: mergedParams['MCP_LoyaltyId'] || {}
        });
        
        // Step 5: Fetch loyalty data with the config
        await fetchLoyaltyData(memberId, mergedConfig);
        
        setIsInitialized(true);
        
      } catch (error) {
        errorAlert('Failed to initialize loyalty ID page');
        setIsInitialized(true);
      }
    };

    initializeComponent();

    // Cleanup function
    return () => {
      initializationRef.current = false;
    };
  }, [memberId]); // Only depend on memberId

  // Compute permissions
  const hasCreatePermissions = permissions?.loyaltyId?.create &&
    permissions?.mcpLoyaltyId?.create;

  // Show loading state until initialization is complete
  if (!isInitialized || !config) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
        Loading...
      </Box>
    );
  }

  return (
    <Box>
      <Banner memberId={memberId} name="loyaltyid" />
      <Box sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        mb: 2,
        mt: 1
      }}>
        <Typography {...({ variant: "title-large", sx: { m: 0 } } as any)} className="host-large-title">
          {(config && config.label) || 'Loyalty ID'}
        </Typography>
        <Box sx={{ display: 'flex', gap: 2.5, mr: 1.25 }}>
          {hasCreatePermissions && hasConfig('add-loyaltyid') && (
            <Button
              variant="filled"
              color="primary"
              onClick={() => openSideNav('add-loyaltyid')}
              startIcon={<span className="mdi mdi-swap-vertical-bold" />}
            >
              Add LoyaltyId
            </Button>
          )}
        </Box>
      </Box>
      
      <Box sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 3,
        '&.table-with-chips-and-badge': {}
      }}>
        <DynamicTable
          rows={data}
          config={config}
          handlers={handlers}
        />
      </Box>
      
      {/* Side Navigation for Dynamic Form */}
      {showSideNav && (
        <DynamicForm
          refKey={formRefKey}
          handlers={handlers}
          memberId={memberId}
        />
      )}

      {/* Dialog for add loyalty ID */}
      {dialogOpen && dialogConfig && (
        <DialogBox
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          viewType={dialogConfig.viewType}
          header={dialogConfig.header}
          data={{
            data: dialogConfig.data,
            enableBtn: true
          }}
          config={dialogConfig.config}
          class={dialogConfig.class}
          handlers={{
            confirmAction: async () => {
              await addLoyaltyIdHandler(dialogConfig.confirmParam);
              setDialogOpen(false);
            }
          }}
          okBtn="Confirm"
          closeBtn="Cancel"
        />
      )}
    </Box>
  );
};

export default LoyaltyId;