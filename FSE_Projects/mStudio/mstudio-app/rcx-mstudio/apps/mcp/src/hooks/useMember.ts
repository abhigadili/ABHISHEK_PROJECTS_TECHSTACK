import { useCallback } from 'react';
import { createServiceHook } from '@rcx-mstudio/shared-services';
import { AxiosResponse } from 'axios';
import axiosInstance from '../services/http/axiosInstance';
import { ActivityParams } from '../types/models';
import moment from 'moment';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { useUiConfig } from './useUiConfig';
import {
  setLoyaltyID as setLoyaltyIDAction,
  setMember as setMemberAction,
} from '../store/slices/memberSlice';

const memberMethods = {
  getMergeHistories: async (axios: any, { memberId, params }: any) => {
    const query = {
      survivorId: memberId
    };
    let url = `api/mergehistories?query=${JSON.stringify(query)}`;
    if (params && params.sort) {
      url += '&sort=' + JSON.stringify(params.sort);
    }
    const response: AxiosResponse<any> = await axios.get(url);
    return response.data;
  },
  getVictim: async (axios: any, { survivorId, params }: any) => {
    const url = `api/mergetrail/${survivorId}?survivor=true`;
    const response: AxiosResponse<any> = await axios.get(url, { params });
    return response.data;
  },
  getProfile: async (axios: any, params: any) => {
    const url = 'api/profile';
    params.group = 'true';
    const response: AxiosResponse<any> = await axios.get(url, { params });
    return response.data;
  },
  getClientProfile: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.get('api/clientProfile', { params });
    return response.data;
  },
  populateMember: async (axios: any, { params, type }: any) => {
    let url = 'api/members';
    if (type === 'loyaltyId') {
      url += '/findByLoyaltyId';
    } else {
      params.group = (params && params.group === 'false') ? 'false' : 'true';
    }
    const response: AxiosResponse<any> = await axios.get(url, { params });
    return response.data;
  },
  populateLoyaltyIds: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.get('api/loyaltyids', { params });
    return response.data;
  },
  addLoyaltyId: async (axios: any, { payload, query }: any) => {
    const url = query ? `api/loyaltyids?${query}` : 'api/loyaltyids';
    const response: AxiosResponse<any> = await axios.post(url, payload);
    return response.data;
  },
  updateLoyaltyId: async (axios: any, { payload, loyaltyIdId }: any) => {
    const response: AxiosResponse<any> = await axios.patch(`api/loyaltyids/${loyaltyIdId}`, payload);
    return response.data;
  },
  populateStreakPolicies: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.get('api/streakpolicies', { params });
    return response.data;
  },
  populateStreakEventLogs: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.get('api/streakeventlogs', { params });
    return response.data;
  },
  populateAccount: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.get('api/accounts', { params });
    return response.data;
  },
  getMemberInfo: async (axios: any, { memberId, params }: any) => {
    const url = `api/members/${memberId}`;
    params.group = 'true';
    const response: AxiosResponse<any> = await axios.get(url, { params });
    return response.data;
  },
  getMemberStreakHistories: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.get('api/streakhistories', { params });
    return response.data;
  },
  populateRewards: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.get('api/rewards', { params });
    return response.data;
  },
  populateGlobalOffers: async (axios: any, { memberId, params }: any) => {
    const url = `api/members/${memberId}/offers?filter=global`;
    const response: AxiosResponse<any> = await axios.get(url, { params });
    return response.data;
  },
  populateOffers: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.get('api/offers', { params });
    return response.data;
  },
  mergeMember: async (axios: any, { params, mergeType }: any) => {
    let url = '';
    if (mergeType === 'Activity') {
      url = 'member-merge';
    } else {
      const { survivour, victim } = params;
      url = `api/members/${survivour}/merge/${victim}`;
      params = {};
    }
    const response: AxiosResponse<any> = await axios.post(url, params);
    return response.data;
  },
  unMergeMember: async (axios: any, { survivorId, params }: any) => {
    const url = `api/members/unmerge/${survivorId}`;
    const response: AxiosResponse<any> = await axios.post(url, params);
    return response.data;
  },
  memberActivity: async (axios: any, { params, query }: any) => {
    const autoEnrollQuery = 'autoEnroll=false';
    const finalQuery = query ? `${query}&${autoEnrollQuery}` : autoEnrollQuery;
    const url = `api/activity?${finalQuery}`;

    // Handle date formatting if needed
    if (params.date) {
      params.date = moment(params.date).format('YYYY-MM-DDTHH:mm:ss.SSS');
    }

    const response: AxiosResponse<any> = await axios.post(url, params);
    return response.data;
  },
  cancelActivity: async (axios: any, { memberId, activityId, params }: any) => {
    const url = `api/activity/${memberId}/cancel/${activityId}/${memberId}`;
    const response: AxiosResponse<any> = await axios.post(url, { params });
    return response.data;
  },
  populateNotes: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.get('api/notes', { params });
    return response.data;
  },
  populateTiers: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.get('api/tierhistories', { params });
    return response.data;
  },
  populateMemberSegments: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.get('api/membersegments', { params });
    return response.data;
  },
  retryApiCall: async (axios: any, { params, apiUrl, apiCallType }: any) => {
    const MAX_RETRIES = 5;
    const RETRY_DELAY = 200;

    let attempt = 1;
    const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

    while (attempt <= MAX_RETRIES) {
      try {
        if (apiCallType === 'post') {
          return await axios.post(apiUrl, params);
        }
        else if (apiCallType === 'delete') {
          return await axios.delete(`${apiUrl}/${params}`);
        }
      } catch (error) {
        if (attempt === MAX_RETRIES) {
          throw { errorMessage: 'Giving up after 5 retries' };
        }
        attempt++;
        await delay(RETRY_DELAY);
      }
    }
  },
  addSegment: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.post('api/membersegments', params);
    return response.data;
  },
  removeSegment: async (axios: any, id: string) => {
    const response: AxiosResponse<any> = await axios.delete(`api/membersegments/${id}`);
    return response.data;
  },
  populatePreferences: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.get('api/memberpreferences', { params });
    return response.data;
  },
  populateAdjustmentHistory: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.get('api/activityhistories', { params });
    return response.data;
  },
  addNote: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.post('api/notes', params);
    return response.data;
  },
  getMemberHistory: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.get('api/activityhistories', { params });
    return response.data;
  },
  getMemberHistoryCount: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.get('api/activityhistories/count', { params });
    return response.data;
  },
  getRewardUsageHistory: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.get('api/rewardusagehistories', { params });
    return response.data;
  },
  populateHistoryLogs: async (axios: any, ids: any) => {
    const query = {
      activityId: ids
    };
    const url = `api/activity/log?query=${JSON.stringify(query)}`;
    const response: AxiosResponse<any> = await axios.get(url);
    return response.data;
  },
  getUsers: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.get('api/users', { params });
    return response.data;
  },
  getProducts: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.get('api/products', { params });
    return response.data;
  },
  getLocations: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.get('api/locations', { params });
    return response.data;
  },
  getEnums: async (axios: any, params: any) => {
    const url = 'api/enums';
    let { query = '{}' } = params || {};
    try {
      if (typeof query === 'string') {
        query = JSON.parse(query);
      }
    } catch (e) {
      // Ignore parsing errors
    }
    if (typeof query === 'object') {
      if (!query.ignoreStatusCheck) {
        query.status = 'Active';
      } else {
        delete query.ignoreStatusCheck;
      }
      query = JSON.stringify(query);
    }
    const opts = { ...params, query };
    const response: AxiosResponse<any> = await axios.get(url, { params: opts });
    return response.data;
  },
  updateMember: async (axios: any, { params, memberId }: any) => {
    const url = `api/members/${memberId}`;
    const response: AxiosResponse<any> = await axios.patch(url, params);
    return response.data;
  },
  getTierHistoryLogs: async (axios: any, tierId: any) => {
    const url = `api/tierhistory/${tierId}/log/`;
    const response: AxiosResponse<any> = await axios.get(url);
    return response.data;
  },
  getEarnDataLogs: async (axios: any, activityId: any) => {
    const url = `api/accruals/${activityId}/log/`;
    const response: AxiosResponse<any> = await axios.get(url);
    return response.data;
  },
  getTiers: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.get('api/tierpolicies', { params });
    return response.data;
  },
  getMemberProfile: async (axios: any, { loyaltyId, params }: any) => {
    const url = `api/members/${loyaltyId}/profile`;
    const response: AxiosResponse<any> = await axios.get(url, { params });
    return response.data;
  },
  populateMemberAggregates: async (axios: any, { params, aggType }: any) => {
    const url = `api/${aggType.toLowerCase()}aggregates`;
    const response: AxiosResponse<any> = await axios.get(url, { params });
    return response.data;
  },
  linkMember: async (axios: any, { params, accountId }: any) => {
    if (accountId) {
      const url = `api/accounts/${accountId}`;
      const response: AxiosResponse<any> = await axios.patch(url, params);
      return response.data;
    } else {
      const response: AxiosResponse<any> = await axios.post('api/accounts', params);
      return response.data;
    }
  },
  unlinkMember: async (axios: any, params: any) => {
    const url = `api/accounts/unlink?query=${params.query}`;
    const response: AxiosResponse<any> = await axios.post(url, params);
    return response.data;
  },
  enrollMember: async (axios: any, { data, params }: any) => {
    let url = 'api/members/enroll';
    if (params && Object.keys(params).length) {
      const queryParams = Object.entries(params).map(([key, value]) => `${key}=${value}`).join('&');
      url += `?${queryParams}`;
    }
    const response: AxiosResponse<any> = await axios.post(url, data);
    return response.data;
  },
  updateCRMProfile: async (axios: any, { data, memberId }: any) => {
    const url = `api/crmprofiles/${memberId}`;
    const response: AxiosResponse<any> = await axios.patch(url, data);
    return response.data;
  },
  getAccrualItems: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.get('api/accrualitems', { params });
    return response.data;
  },
  getRedemptionItems: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.get('api/redemptionitems', { params });
    return response.data;
  },
  addPreferences: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.post('api/memberpreferences', params);
    return response.data;
  },
  removePreference: async (axios: any, id: string) => {
    const response: AxiosResponse<any> = await axios.delete(`api/memberpreferences/${id}`);
    return response.data;
  },
  updateMemberPreference: async (axios: any, { params, id }: any) => {
    const url = `api/memberpreferences/${id}`;
    const response: AxiosResponse<any> = await axios.patch(url, params);
    return response.data;
  },
};

const useMemberService = createServiceHook(
  { basePath: 'api/', axiosInstance },
  memberMethods
);

export const useMember = () => {
  const dispatch = useAppDispatch();
  const loyaltyID = useAppSelector((state) => state.member?.loyaltyID);
  const member = useAppSelector((state) => state.member?.member);
  const { getActivityDateFormat } = useUiConfig();

  const {
    getMergeHistories: getMergeHistoriesService,
    getVictim: getVictimService,
    getProfile: getProfileService,
    getClientProfile: getClientProfileService,
    populateMember: populateMemberService,
    populateLoyaltyIds: populateLoyaltyIdsService,
    addLoyaltyId: addLoyaltyIdService,
    updateLoyaltyId: updateLoyaltyIdService,
    populateStreakPolicies: populateStreakPoliciesService,
    populateStreakEventLogs: populateStreakEventLogsService,
    populateAccount: populateAccountService,
    getMemberInfo: getMemberInfoService,
    getMemberStreakHistories: getMemberStreakHistoriesService,
    populateRewards: populateRewardsService,
    populateGlobalOffers: populateGlobalOffersService,
    populateOffers: populateOffersService,
    mergeMember: mergeMemberService,
    unMergeMember: unMergeMemberService,
    memberActivity: memberActivityService,
    cancelActivity: cancelActivityService,
    populateNotes: populateNotesService,
    populateTiers: populateTiersService,
    populateMemberSegments: populateMemberSegmentsService,
    addSegment: addSegmentService,
    removeSegment: removeSegmentService,
    populatePreferences: populatePreferencesService,
    populateAdjustmentHistory: populateAdjustmentHistoryService,
    addNote: addNoteService,
    getMemberHistory: getMemberHistoryService,
    getMemberHistoryCount: getMemberHistoryCountService,
    getRewardUsageHistory: getRewardUsageHistoryService,
    populateHistoryLogs: populateHistoryLogsService,
    getUsers: getUsersService,
    getProducts: getProductsService,
    getLocations: getLocationsService,
    getEnums: getEnumsService,
    updateMember: updateMemberService,
    getTierHistoryLogs: getTierHistoryLogsService,
    getEarnDataLogs: getEarnDataLogsService,
    getTiers: getTiersService,
    getMemberProfile: getMemberProfileService,
    populateMemberAggregates: populateMemberAggregatesService,
    linkMember: linkMemberService,
    unlinkMember: unlinkMemberService,
    enrollMember: enrollMemberService,
    updateCRMProfile: updateCRMProfileService,
    getAccrualItems: getAccrualItemsService,
    getRedemptionItems: getRedemptionItemsService,
    addPreferences: addPreferencesService,
    removePreference: removePreferenceService,
    updateMemberPreference: updateMemberPreferenceService,
    retryApiCall
  } = useMemberService();

  // Set loyalty ID
  const setLoyaltyIDValue = useCallback(async (lid: any): Promise<void> => {
    dispatch(setLoyaltyIDAction(lid));
  }, [dispatch]);

  // Get merge histories
  const getMergeHistories = useCallback(async (memberId: string, params: any): Promise<any> => {
    return await getMergeHistoriesService({ memberId, params });
  }, [getMergeHistoriesService]);

  // Get victim
  const getVictim = useCallback(async (survivorId: string, params: any): Promise<any> => {
    return await getVictimService({ survivorId, params });
  }, [getVictimService]);

  // Set active member
  const setActiveMember = useCallback((memberData: any): void => {
    dispatch(setMemberAction(memberData));
  }, [dispatch]);

  // Get profile
  const getProfile = useCallback(async (params: any): Promise<any> => {
    return await getProfileService(params);
  }, [getProfileService]);

  // Get client profile
  const getClientProfile = useCallback(async (params: any): Promise<any> => {
    return await getClientProfileService(params);
  }, [getClientProfileService]);

  // Populate member
  const populateMember = useCallback(async (params: any, type?: string): Promise<any> => {
    return await populateMemberService({ params, type });
  }, [populateMemberService]);

  // Populate loyalty IDs
  const populateLoyaltyIds = useCallback(async (params: any): Promise<any> => {
    return await populateLoyaltyIdsService(params);
  }, [populateLoyaltyIdsService]);

  const addLoyaltyId = useCallback(async (payload: any, query?: string): Promise<any> => {
    return await addLoyaltyIdService({ payload, query });
  }, [addLoyaltyIdService]);

  const updateLoyaltyId = useCallback(async (payload: any, loyaltyIdId: string): Promise<any> => {
    return await updateLoyaltyIdService({ payload, loyaltyIdId });
  }, [updateLoyaltyIdService]);

  // Populate streak policies
  const populateStreakPolicies = useCallback(async (params: any): Promise<any> => {
    return await populateStreakPoliciesService(params);
  }, [populateStreakPoliciesService]);

  // Populate streak event logs
  const populateStreakEventLogs = useCallback(async (params: any): Promise<any> => {
    return await populateStreakEventLogsService(params);
  }, [populateStreakEventLogsService]);

  // Populate account
  const populateAccount = useCallback(async (params: any): Promise<any> => {
    return await populateAccountService(params);
  }, [populateAccountService]);

  // Get member info
  const getMemberInfo = useCallback(async (memberId: string, params: any): Promise<any> => {
    return await getMemberInfoService({ memberId, params });
  }, [getMemberInfoService]);

  // Get member streak histories
  const getMemberStreakHistories = useCallback(async (params: any): Promise<any> => {
    return await getMemberStreakHistoriesService(params);
  }, [getMemberStreakHistoriesService]);

  // Populate rewards
  const populateRewards = useCallback(async (params: any): Promise<any> => {
    return await populateRewardsService(params);
  }, [populateRewardsService]);

  // Populate global offers
  const populateGlobalOffers = useCallback(async (memberId: string, params: any): Promise<any> => {
    return await populateGlobalOffersService({ memberId, params });
  }, [populateGlobalOffersService]);

  // Populate offers
  const populateOffers = useCallback(async (params: any): Promise<any> => {
    return await populateOffersService(params);
  }, [populateOffersService]);

  // Merge member
  const mergeMember = useCallback(async (params: any, mergeType: string): Promise<any> => {
    const result = await mergeMemberService({ params, mergeType });
    return { data: result };
  }, [mergeMemberService]);

  // Unmerge member
  const unMergeMember = useCallback(async (params: any): Promise<any> => {
    return await unMergeMemberService({ survivorId: params.survivorId, params });
  }, [unMergeMemberService]);

  // Member activity
  const memberActivity = useCallback(async (params: ActivityParams, query?: string): Promise<any> => {
    if (!params.loyaltyID && loyaltyID) {
      params.loyaltyID = loyaltyID;
    }

    // Handle date formatting based on activityDateFormat config
    const activityDateFormat = getActivityDateFormat();
    if (activityDateFormat && params.date) {
      if (activityDateFormat.type === 'utc') {
        params.date = moment(params.date).utc() as any;
      } else {
        params.date = moment(params.date).format(activityDateFormat.format || 'YYYY-MM-DDTHH:mm:ss.SSS') as any;
      }
    }

    return await memberActivityService({ params, query });
  }, [loyaltyID, memberActivityService, getActivityDateFormat]);

  // Cancel activity
  const cancelActivity = useCallback(async ({ memberId, activityId, ...params }: any): Promise<any> => {
    return await cancelActivityService({ memberId, activityId, params });
  }, [cancelActivityService]);

  // Populate notes
  const populateNotes = useCallback(async (params: any): Promise<any> => {
    return await populateNotesService(params);
  }, [populateNotesService]);

  // Populate tiers
  const populateTiers = useCallback(async (params: any): Promise<any> => {
    return await populateTiersService(params);
  }, [populateTiersService]);

  // Populate member segments
  const populateMemberSegments = useCallback(async (params: any): Promise<any> => {
    return await populateMemberSegmentsService(params);
  }, [populateMemberSegmentsService]);

  // Add segment
  const addSegment = useCallback(async (params: any): Promise<any> => {
    return await retryApiCall({ params: params, apiUrl: 'api/membersegments', apiCallType: 'post' });
  }, [retryApiCall]);

  // Remove segment
  const removeSegment = useCallback(async (id: string): Promise<any> => {
    return await retryApiCall({ params: id, apiUrl: 'api/membersegments', apiCallType: 'delete' });
  }, [retryApiCall]);

  // Populate preferences
  const populatePreferences = useCallback(async (params: any): Promise<any> => {
    return await populatePreferencesService(params);
  }, [populatePreferencesService]);

  // Populate adjustment history
  const populateAdjustmentHistory = useCallback(async (params: any): Promise<any> => {
    return await populateAdjustmentHistoryService(params);
  }, [populateAdjustmentHistoryService]);

  // Add note
  const addNote = useCallback(async (params: any): Promise<any> => {
    return await retryApiCall({ params: params, apiUrl: 'api/notes', apiCallType: 'post' });
  }, [retryApiCall]);

  // Get member history
  const getMemberHistory = useCallback(async (params: any): Promise<any> => {
    return await getMemberHistoryService(params);
  }, [getMemberHistoryService]);

  // Get member history count
  const getMemberHistoryCount = useCallback(async (params: any): Promise<any> => {
    return await getMemberHistoryCountService(params);
  }, [getMemberHistoryCountService]);

  // Get reward usage history
  const getRewardUsageHistory = useCallback(async (params: any): Promise<any> => {
    return await getRewardUsageHistoryService(params);
  }, [getRewardUsageHistoryService]);

  // Populate history logs
  const populateHistoryLogs = useCallback(async (ids: any): Promise<any> => {
    return await populateHistoryLogsService(ids);
  }, [populateHistoryLogsService]);

  // Get users
  const getUsers = useCallback(async (params: any): Promise<any> => {
    return await getUsersService(params);
  }, [getUsersService]);

  // Get products
  const getProducts = useCallback(async (params: any): Promise<any> => {
    return await getProductsService(params);
  }, [getProductsService]);

  // Get locations
  const getLocations = useCallback(async (params: any): Promise<any> => {
    return await getLocationsService(params);
  }, [getLocationsService]);

  // Get enums
  const getEnums = useCallback(async (params: any): Promise<any> => {
    return await getEnumsService(params);
  }, [getEnumsService]);

  // Update member
  const updateMember = useCallback(async (params: any, memberId: any): Promise<any> => {
    return await updateMemberService({ params, memberId });
  }, [updateMemberService]);

  // Get tier history logs
  const getTierHistoryLogs = useCallback(async (tierId: any): Promise<any> => {
    return await getTierHistoryLogsService(tierId);
  }, [getTierHistoryLogsService]);

  // Get earn data logs
  const getEarnDataLogs = useCallback(async (activityId: any): Promise<any> => {
    return await getEarnDataLogsService(activityId);
  }, [getEarnDataLogsService]);

  // Get tiers
  const getTiers = useCallback(async (params: any): Promise<any> => {
    return await getTiersService(params);
  }, [getTiersService]);

  // Get member profile
  const getMemberProfile = useCallback(async (loyaltyId: string, params: any): Promise<any> => {
    return await getMemberProfileService({ loyaltyId, params });
  }, [getMemberProfileService]);

  // Populate member aggregates
  const populateMemberAggregates = useCallback(async (params: any, aggType: string): Promise<any> => {
    return await populateMemberAggregatesService({ params, aggType });
  }, [populateMemberAggregatesService]);

  // Link member
  const linkMember = useCallback(async (params: any, accountId?: any): Promise<any> => {
    return await linkMemberService({ params, accountId });
  }, [linkMemberService]);

  // Unlink member
  const unlinkMember = useCallback(async (params: any): Promise<any> => {
    return await unlinkMemberService(params);
  }, [unlinkMemberService]);

  // Enroll member
  const enrollMember = useCallback(async (data: any, params: Record<string, any> = {}): Promise<any> => {
    return await enrollMemberService({ data, params });
  }, [enrollMemberService]);

  // Update CRM profile
  const updateCRMProfile = useCallback(async (data: any, memberId: any): Promise<any> => {
    return await updateCRMProfileService({ data, memberId });
  }, [updateCRMProfileService]);

  // Get accrual items
  const getAccrualItems = useCallback(async (params: any): Promise<any> => {
    return await getAccrualItemsService(params);
  }, [getAccrualItemsService]);

  // Get redemption items
  const getRedemptionItems = useCallback(async (params: any): Promise<any> => {
    return await getRedemptionItemsService(params);
  }, [getRedemptionItemsService]);

  // Add preferences
  const addPreferences = useCallback(async (params: any): Promise<any> => {
    return await addPreferencesService(params);
  }, [addPreferencesService]);

  // Remove preference
  const removePreference = useCallback(async (id: string): Promise<any> => {
    return await removePreferenceService(id);
  }, [removePreferenceService]);

  // Update member preference
  const updateMemberPreference = useCallback(async (params: any, id: string): Promise<any> => {
    return await updateMemberPreferenceService({ params, id });
  }, [updateMemberPreferenceService]);

  return {
    loyaltyID,
    member,
    setLoyaltyIDValue,
    getMergeHistories,
    getVictim,
    setActiveMember,
    getProfile,
    getClientProfile,
    populateMember,
    populateLoyaltyIds,
    addLoyaltyId,
    updateLoyaltyId,
    populateStreakPolicies,
    populateStreakEventLogs,
    populateAccount,
    getMemberInfo,
    getMemberStreakHistories,
    populateRewards,
    populateGlobalOffers,
    populateOffers,
    mergeMember,
    unMergeMember,
    memberActivity,
    cancelActivity,
    populateNotes,
    populateTiers,
    populateMemberSegments,
    addSegment,
    removeSegment,
    populatePreferences,
    populateAdjustmentHistory,
    addNote,
    getMemberHistory,
    getMemberHistoryCount,
    getRewardUsageHistory,
    populateHistoryLogs,
    getUsers,
    getProducts,
    getLocations,
    getEnums,
    updateMember,
    getTierHistoryLogs,
    getEarnDataLogs,
    getTiers,
    getMemberProfile,
    populateMemberAggregates,
    linkMember,
    unlinkMember,
    enrollMember,
    updateCRMProfile,
    getAccrualItems,
    getRedemptionItems,
    addPreferences,
    removePreference,
    updateMemberPreference
  };
};
