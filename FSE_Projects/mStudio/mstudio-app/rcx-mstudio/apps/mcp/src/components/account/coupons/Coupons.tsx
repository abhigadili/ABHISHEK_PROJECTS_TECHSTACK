import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Select
} from '@lm-org/rds';
import { AddCircle as AddCircleIcon } from '@mui/icons-material';
import moment from 'moment';
import _ from 'lodash';
import { useSidenav } from '../../../contexts/SidenavContext';
import Banner from '../../../shared/layout/banner/Banner';
import DynamicTable from '../../../shared/layout/dynamic-table/DynamicTable';
import DateRange from '../../../shared/layout/date-range/DateRange';
import AddCoupon from '../add-coupon/AddCoupon';
import DynamicForm from '../../../shared/layout/dynamic-form/DynamicForm';
import DialogBox from '../../../shared/layout/dialog-box/DialogBox';
import { useAuth, useAlert, useMember, useMemberAccount,  useUiConfig, useProgram, useUtils } from '@/hooks';

const Coupons: React.FC = () => {
  const { id: memberId } = useParams<{ id: string }>();
  const { errorAlert, successAlert, infoAlert } = useAlert();
  const { 
    populateOffers, 
    populateGlobalOffers, 
    cancelActivity, 
    memberActivity 
  } = useMember();
  const { 
    getMemberPrograms, 
    generateProgramDetails, 
    getUserPermissions,
    fetchLoyaltyInfoAsync 
  } = useMemberAccount();
  const { populateRewardPolicies } = useProgram();
  const { getListViewConfig, getConfigKeys, getConfig, getChildConfig } = useUiConfig();
  const { getOverlayPermissions } = useUtils();
  const { getUser, getServerInfo } = useAuth();
  const { openSidenav, setSidenavContent, isOpen } = useSidenav();

  // State
  const [ELEMENT_DATA, setELEMENT_DATA] = useState<any[]>([]);
  const [policiesFilter, setPoliciesFilter] = useState<any[]>([]);
  const [programChoosen, setProgramChoosen] = useState<string>('');
  const [currentFilter, setCurrentFilter] = useState<any>(null);
  const [quickFilters, setQuickFilters] = useState<any[]>([]);
  const [permissions, setPermissions] = useState<any>({});
  const [config, setConfig] = useState<any>(null);
  const [checkTimesUsed, setCheckTimesUsed] = useState<boolean>(false);
  const [labels, setLabels] = useState<string[]>([]);
  const [hideAddCouponButton, setHideAddCouponButton] = useState<boolean>(false);
  const [queryOptions, setQueryOptions] = useState<any>({});
  const [offerPoliciesMap, setOfferPoliciesMap] = useState<Map<string, boolean>>(new Map());
  const [offerPolicies, setOfferPolicies] = useState<any[]>([]);
  const [restrictingLinkedMemOffers, setRestrictingLinkedMemOffers] = useState<any>(false);
  const [couponTypes, setCouponTypes] = useState<any>(null);
  const [couponsTypeLabel, setCouponsTypeLabel] = useState<string>('Coupon Type');
  const [selectedCouponFilter, setSelectedCouponFilter] = useState<string>('Active');
  const [fromDate, setFromDate] = useState<any>(moment().subtract(30, 'days').startOf('day'));
  const [toDate, setToDate] = useState<any>(moment().endOf('day'));
  const [showDateRangeFilter, setShowDateRangeFilter] = useState<boolean>(false);
  const [dateRangeDays, setDateRangeDays] = useState<number>(30);
  const [allCoupons, setAllCoupons] = useState<any[]>([]);
  const [selectedInput, setSelectedInput] = useState<any>({});
  const [formRefKey, setFormRefKey] = useState<string>('');
  const [voidDialogOpen, setVoidDialogOpen] = useState<boolean>(false);
  const [checkPermOnAddCoupon, setCheckPermOnAddCoupon] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [configurations, setConfigurations] = useState<any>({});
  const [tabName, setTabName] = useState<string>('Coupons');
  const [couponsConfig, setCouponsConfig] = useState<any>({});

  // Use refs for stable references to avoid unnecessary re-renders
  const queryOptionsRef = React.useRef(queryOptions);
  const offerPoliciesMapRef = React.useRef(offerPoliciesMap);
  const configRef = React.useRef(config);
  const checkTimesUsedRef = React.useRef(checkTimesUsed);
  const parentConfig = 'coupons';
  
  React.useEffect(() => {
    queryOptionsRef.current = queryOptions;
  }, [queryOptions]);
  
  React.useEffect(() => {
    offerPoliciesMapRef.current = offerPoliciesMap;
  }, [offerPoliciesMap]);
  
  React.useEffect(() => {
    configRef.current = config;
  }, [config]);
  
  React.useEffect(() => {
    checkTimesUsedRef.current = checkTimesUsed;
  }, [checkTimesUsed]);

  // Helper functions (must be declared before populateCouponsFunc)
  const filterOffers = (filterValue: string) => {
    if (filterValue === 'All') {
      setELEMENT_DATA(allCoupons);
      return;
    }
    
    let data = allCoupons.filter((eachRow: any) => {
      if (eachRow.status.trim().toLowerCase().includes(filterValue.trim().toLowerCase())) {
        return eachRow;
      }
    });
    setELEMENT_DATA(data);
  };

  const updateCouponsTable = () => {
    // Table update is handled by DynamicTable
  };

  const fetchAppeasableRewardPolicies = async (programIds: string[]) => {
    let date = new Date().toISOString();
    let params = {
      query: JSON.stringify({
        program: { $in: programIds },
        isAppeasement: true,
        intendedUse: 'Offer',
        expirationDate: { $gt: date }
      })
    };
    
    let policies: any[] = [];
    try {
      policies = await populateRewardPolicies(params);
    } catch (e: any) {
      policies = [];
      errorAlert(e.errorMessage || 'Unable to load appeasable coupons');
    }
    setPoliciesFilter(policies);
  };

  const restrictLinkedMemberOffers = async (programIds: string[]) => {
    let params = {
      query: JSON.stringify({
        program: { $in: programIds },
        intendedUse: 'Offer',
        'ext.showLinked': { $ne: true }
      }),
      select: 'name'
    };
    
    try {
      const policies = await populateRewardPolicies(params);
      const map = new Map<string, boolean>();
      policies.forEach((policy: any) => {
        map.set(policy.name, false);
      });
      setOfferPolicies(policies);
      setOfferPoliciesMap(map);
    } catch (e: any) {
      setOfferPolicies([]);
      errorAlert(e.errorMessage || (config?.couponsErrorMessage || 'Unable to load coupons'));
    }
  };

  // Memoized populateCouponsFunc
  const populateCouponsFunc = useCallback(async () => {
    if (!currentFilter || !memberId || isLoading) return;

    setIsLoading(true);
    let filter = currentFilter;
    setProgramChoosen(filter.programName);
    let memberIds: string[] = [];
    let allCouponsArray: any[] = [];
    
    if (Array.isArray(filter.memberIds[0])) {
      filter.memberIds.forEach((ele: any) => {
        memberIds = memberIds.concat(ele);
      });
    } else {
      memberIds = filter.memberIds;
    }
    
    if (restrictingLinkedMemOffers) {
      await restrictLinkedMemberOffers(filter.programIds);
    }
    
    for (let memberIdItem of memberIds) {
      let commonQuery: any = { type: 'Offer', member: memberIdItem, isGlobal: false };
      let couponParams: any = {
        sort: JSON.stringify(queryOptionsRef.current.sort || {}),
        populate: JSON.stringify([{ path: 'policyId', select: { name: 1, desc: 1, ext: 1, effectiveDate: 1, expirationDate: 1, isAppeasement: 1 } }]),
        query: showDateRangeFilter ?
          JSON.stringify({
            ...commonQuery,
            effectiveDate: {
              $gte: moment(fromDate).startOf('day').format('YYYY-MM-DDTHH:mm:ss.SSS'),
              $lte: moment(toDate).endOf('day').format('YYYY-MM-DDTHH:mm:ss.SSS')
            }
          }) :
          JSON.stringify({
            ...commonQuery,
            expiresOn: { $gte: new Date() }
          })
      };
      
      let memberCoupons: any[] = [];
      let offers: any;
      let globalOffers: any;

      try {
        offers = await populateOffers(couponParams);
        
        if (restrictingLinkedMemOffers && memberIdItem !== memberId) {
          offers = offers.filter((offer: any) => {
            return !offerPoliciesMapRef.current.has(offer.name);
          });
        }
        
        if (!configRef.current?.hideGlobalOffers) {
          let currentDate = moment(new Date()).startOf('day').format('YYYY-MM-DDTHH:mm:ss.SSS');
          let globalCouponParams = {
            txnDate: currentDate
          };
          globalOffers = await populateGlobalOffers(memberIdItem, globalCouponParams);
        }
        
        memberCoupons = configRef.current?.hideGlobalOffers ? offers : offers.concat(globalOffers || []);
      } catch (e: any) {
        memberCoupons = [];
        errorAlert(e.errorMessage || 'Unable to load coupons');
      }
      
      allCouponsArray = allCouponsArray.concat(memberCoupons);
    }
    
    setAllCoupons(allCouponsArray);

    const processedCoupons = allCouponsArray.map((c: any) => {
      if (c.timesUsed > 0) {
        if (checkTimesUsedRef.current && c.timesUsed > 0) {
          c.showCancelBtn = false;
        }
        if (
          (c.timesUsed > 0 && configRef.current && (configRef.current.redeemBenefit || configRef.current.markSingleUseRedeemed && c.singleUse)) ||
          (c.timesUsed > 0 && !c.singleUse && new Date(c.expiresOn).getTime() < new Date().getTime())
        ) {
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
      return c;
    });
    
    setELEMENT_DATA(processedCoupons);
    updateCouponsTable();
    fetchAppeasableRewardPolicies(filter.programIds);
    
    setIsLoading(false);
  }, [currentFilter, memberId, restrictingLinkedMemOffers, showDateRangeFilter, 
      fromDate, toDate]);

  // Memoized handlers to prevent unnecessary re-renders
  const handlers = React.useMemo(() => ({
    applyProgramFilter: (filter: any) => {
      setCurrentFilter(JSON.parse(JSON.stringify(filter)));
    },

    populateCoupons: () => {
      populateCouponsFunc();
    },

    cancelCoupon: async (data: any) => {
      const preFix = config && config['cancel-coupon']?.extTxnPrefix || 'mcpCancelCoupon';
      const currentDate = moment(new Date()).format('YYYY-MM-DDTHH:mm:ss.SSS');
      const activity = Object.assign({}, config && config['cancel-coupon'] && config['cancel-coupon']['activity-template'], {
        couponCode: data.activity,
        date: currentDate,
        externalTxnId: `${preFix}-` + getUser('_id') + '-' + currentDate
      });
      try {
        await memberActivity(activity);
        setTimeout(() => {
          populateCouponsFunc();
        }, 500);
        infoAlert('Coupon is cancelled successfully');
      } catch (err: any) {
        errorAlert(err.errorMessage || 'Unable to cancel the coupon, please try again later');
      }
    },

    postActivity: (data: any, action: any) => {
      setSelectedInput(data);
      setFormRefKey(action && action.ref ? action.ref : '');
      openSideNavForForm(action.ref || '');
    },

    voidCoupon: (data: any, action: any) => {
      setSelectedInput(data);
      setFormRefKey(action && action.ref ? action.ref : '');
      
      if (action.postActivity) {
        const confirmDialogOptions = config && config['void-coupon'] && config['void-coupon']['confirm-dialog'];
        if (confirmDialogOptions) {
          setVoidDialogOpen(true);
        }
      } else {
        openSideNavForForm(action.ref || '');
      }
    },

    canDispCancelAct: (actionConfig: any, row: any) => {
      let result = true;

      const inactiveOfferStatuses = ['Redeemed', 'Cancelled', 'Expired'];

      if (inactiveOfferStatuses.includes(row.status)) {
        return false;
      }
      
      if (actionConfig && actionConfig.text === 'Void' && actionConfig.hideVoidForDuplicates) {
        if (!row || !row._id || !row.member) {
          return false;
        }

        const offerName = row.name || (row.policyId?.name);

        if (offerName) {
          return allCoupons.some(coupon =>
            coupon &&
            (coupon.name === offerName || coupon.policyId?.name === offerName) &&
            coupon.status && !inactiveOfferStatuses.includes(coupon.status) &&
            coupon._id && coupon._id !== row._id &&
            coupon.member && coupon.member === row.member);
        }
      }

      if (actionConfig && row && actionConfig.showBasedOn) {
        result = _.get(row, actionConfig.showBasedOn);
      }
      
      if (!result) {
        return result;
      }
      
      if (actionConfig.permissions) {
        return checkPermissions(actionConfig.permissions);
      }
      
      return true;
    }
  }), [allCoupons, config]);

  const checkPermissions = (perms: any): boolean => {
    for (let perm of Object.keys(perms)) {
      if (permissions && permissions[perm] && perms[perm].every((key: string) => permissions[perm][key])) {
        return true;
      }
    }
    return false;
  };

  const canShowAddCoupon = (): boolean => {
    if (checkPermOnAddCoupon) {
      if (!permissions || !permissions.mcpAddCoupon || !permissions.mcpAddCoupon.create) {
        return false;
      }
    }
    return true;
  };

  const openSideNavForForm = (refKey: string) => {
    setSidenavContent(
      <DynamicForm
        refKey={refKey}
        record={selectedInput}
        memberId={memberId}
        handlers={handlers}
        parentConfig = {parentConfig}
      />
    );
    openSidenav();
  };

  const openSideNav = () => {
    setSidenavContent(
      <AddCoupon
        currentFilter={currentFilter}
        data={policiesFilter}
        memberId={memberId}
        parentConfig = {parentConfig}
      />
    );
    openSidenav();
  };

  const populateData = useCallback((data: { fromDate: any; toDate: any }) => {
    setFromDate(data.fromDate);
    setToDate(data.toDate);
  }, []);

  const updateData = useCallback(() => {
    setELEMENT_DATA([]);
    updateCouponsTable();
  }, []);

  const confirmVoidCoupon = async () => {
    try {
      let loyaltyInfo = await fetchLoyaltyInfoAsync(selectedInput.member);
      let loyaltyID = loyaltyInfo.loyaltyID || loyaltyInfo.altID;
      const currentDate = moment(new Date()).format('YYYY-MM-DDTHH:mm:ss.SSS');
      let preFix = config && config['void-coupon']?.extTxnPrefix || 'mcpVoidCoupon';
      let activity = Object.assign({}, config && config['void-coupon'] && config['void-coupon']['activity-template'], {
        loyaltyID: loyaltyID,
        date: currentDate,
        couponCode: selectedInput.code,
        externalTxnId: `${preFix}-` + getUser('_id') + '-' + currentDate,
      });
      
      await memberActivity(activity);
      setTimeout(() => {
        populateCouponsFunc();
      }, 1000);
      successAlert(config && config['void-coupon'] && config['void-coupon'].successMessage || 'Request Processed Successfully');
      setVoidDialogOpen(false);
    } catch (err: any) {
      errorAlert(config && config['void-coupon'] && config['void-coupon'].errorMessage || 'Unable to process the request');
    }
  };

  const fetchMemberInfo = async () => {
    const programs = getMemberPrograms();
    if (!programs.length) {
      const results = await generateProgramDetails(memberId!);
      const updatedPrograms = results.programs || [];
      const convertedPrograms = updatedPrograms.map((program: any) => ({
        ...program,
        currentPage: 'coupons'
      }));
      setQuickFilters(convertedPrograms);
      
      convertedPrograms.forEach((filter: any) => {
        if (filter.active) {
          setCurrentFilter(JSON.parse(JSON.stringify(filter)));
        }
      });
    } else {
      const convertedPrograms = programs.map((program: any) => ({
        ...program,
        currentPage: 'coupons'
      }));
      setQuickFilters(convertedPrograms);
      
      convertedPrograms.forEach((filter: any) => {
        if (filter.active) {
          setCurrentFilter(JSON.parse(JSON.stringify(filter)));
        }
      });
    }
  };

  // Effects
  useEffect(() => {
    const initializeComponent = async () => {
      if (!memberId) return;

      try {
        const configData = await getListViewConfig('coupons') || {};
        setConfig(configData);
        setCouponTypes(configData?.couponTypes);
        setShowDateRangeFilter((configData && configData.showDateRangeFilter) || false);
        
        if (showDateRangeFilter) {
          const result = getServerInfo();
          setDateRangeDays(Number(result && result.OFFERS_MAX_DATE_RANGE_DAYS) || 30);
        }
        
        setFromDate(moment().subtract(dateRangeDays, 'days').startOf('day'));
        setToDate(moment().endOf('day'));
        setRestrictingLinkedMemOffers(configData?.restrictLinkedMemberOffers);
        setQueryOptions(configData?.['query-options'] || {});
        
        const configKeys = await getConfigKeys();
        setLabels(configKeys);
        setHideAddCouponButton(!configKeys.includes('add-coupon'));
        
        if (configData.actions && configData.actions.length) {
          let cancelBtn = configData.actions.find((a: any) => a.text === 'Cancel');
          setCheckTimesUsed(cancelBtn && cancelBtn.checkTimesUsed || false);
        }
        
        await fetchMemberInfo();
        
        const memberActPrefs = (await getOverlayPermissions(memberId)) || {};
        const perms = await getUserPermissions();
        const combinedPerms = { ...perms, ...memberActPrefs };
        
        setPermissions({
          Activity: combinedPerms['Activity'] || {},
          mcpAddCoupon: combinedPerms['MCP_ACT_Add_Coupon'] || {},
          redeemBenefit: combinedPerms['MCP_ACT_Redeem_Benefit'] || {},
          voidActiveCoupon: combinedPerms['MCP_ACT_Void_Active_Coupon'] || {},
        });
        
        const configs = await getChildConfig('coupons', 'configurations') || {};
        setConfigurations(configs);
        setTabName(configs.tabName || 'Coupons');
        const couponsCfg = await getConfig('coupons') || {};
        setCouponsConfig(couponsCfg);
        setCheckPermOnAddCoupon(couponsCfg.checkPermOnAddCoupon || false);
      } catch (err) {
        console.error('Error initializing component:', err);
      }
    };

    initializeComponent();
  }, [memberId]);

  // Trigger populateCouponsFunc when currentFilter changes
  useEffect(() => {
    if (currentFilter && memberId && !isLoading) {
      populateCouponsFunc();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentFilter, memberId]);

  // Trigger populateCouponsFunc when date range changes (for date filter)
  useEffect(() => {
    if (currentFilter && memberId && showDateRangeFilter && !isLoading) {
      populateCouponsFunc();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fromDate, toDate]);

  // Listen for sidenav close events - refresh after coupon add
  const wasOpenRef = React.useRef(false);
  useEffect(() => {
    if (wasOpenRef.current && !isOpen && currentFilter && memberId && !isLoading) {
      // Refresh data when sidenav closes (after adding coupon)
      const timeoutId = setTimeout(() => {
        populateCouponsFunc();
      }, 1000);
      wasOpenRef.current = false;
      return () => clearTimeout(timeoutId);
    }
    if (isOpen) {
      wasOpenRef.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const hasConfig = (key: string): boolean => {
    return couponsConfig[key] ? true : false;
  };

  // Filter offers when selectedCouponFilter or allCoupons changes
  useEffect(() => {
    if (selectedCouponFilter && couponTypes && allCoupons.length > 0) {
      filterOffers(selectedCouponFilter);
    } else if (allCoupons.length > 0 && !couponTypes) {
      // If no coupon types filter, just show all coupons
      setELEMENT_DATA(allCoupons);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCouponFilter, couponTypes, JSON.stringify(allCoupons)]);

  if (!config) {
    return null;
  }

  return (
    <Box>
      <Banner memberId={memberId} name="coupons" />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: '17px' }}>
        <Typography {...({ variant: "title-large", sx: { m: 0 } } as any)} className="host-large-title">
          {config?.label || 'Coupons'}
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          {couponTypes && (
            <Box sx={{ minWidth: 200 }}>
              <Select
                id="coupon-type-select"
                label={couponsTypeLabel}
                value={selectedCouponFilter}
                onChange={(value) => setSelectedCouponFilter(value as string)}
                options={Object.entries(couponTypes || {}).map(([key, value]: [string, any]) => ({
                  value: value,
                  label: value
                }))}
              />
            </Box>
          )}
          
          {showDateRangeFilter && (
            <DateRange
              onPopulateData={populateData}
              onUpdateTable={updateData}
              dateRangeDays={dateRangeDays}
            />
          )}
          
          {(() => {
            const hasActivityPermission = permissions && permissions.Activity && permissions.Activity.create;
            const canShow = canShowAddCoupon() && hasConfig('add-coupon');
            
            return hasActivityPermission && canShow && (
              <span className='mt-[20px]'>
              <Button
                variant="filled"
                color="primary"
                onClick={openSideNav}
                startIcon={<AddCircleIcon />}
              >
                Add Coupon
              </Button>
              </span>
            );
          })()}
        </Box>
      </Box>
      
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <DynamicTable
          rows={ELEMENT_DATA}
          config={config}
          handlers={handlers}
          quickFilters={quickFilters}
          permissions={permissions}
          currentProgram={programChoosen}
        />
      </Box>

      {/* Void Coupon Dialog */}
      {voidDialogOpen && (
        <DialogBox
          open={voidDialogOpen}
          onClose={() => setVoidDialogOpen(false)}
          viewType={config?.['void-coupon']?.['confirm-dialog']?.viewType || 'alert'}
          header={config?.['void-coupon']?.['confirm-dialog']?.header || 'Confirm Void Coupon'}
          data={{
            data: (config?.['void-coupon']?.['confirm-dialog']?.message || 'Are you sure you want to void this coupon?') + ' ' + selectedInput?.name + '?',
            enableBtn: true
          }}
          config={config?.['void-coupon']?.['confirm-dialog']}
          class="cnfrm-area"
          parentConfig="coupons"
          handlers={{
            confirmAction: confirmVoidCoupon
          }}
          okBtn="Confirm"
          closeBtn="Cancel"
        />
      )}
    </Box>
  );
};

export default Coupons;
