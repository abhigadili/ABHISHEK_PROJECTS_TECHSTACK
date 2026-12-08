import { useCallback } from 'react';
import { Member, MemberProgram, Account, LoyaltyInfo, UserPermissions } from '../types/models';
import { useMember } from './useMember';
import { useAuth } from './useAuth';
import { useAlert } from './useAlert';
import { useUiConfig } from '@/hooks';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import {
  setMemberId as setMemberIdAction,
  setMemberPrograms as setMemberProgramsAction,
  setMemberHasAccount as setMemberHasAccountAction,
  setActiveMemberInfo as setActiveMemberInfoAction,
  setLinkedMembers as setLinkedMembersAction,
  setActiveMemberLoyaltyId as setActiveMemberLoyaltyIdAction,
  setUserPermissions as setUserPermissionsAction,
  setHasDisabledSegment as setHasDisabledSegmentAction,
  setPermissions as setPermissionsAction,
} from '../store/slices/memberAccountSlice';

export const useMemberAccount = () => {
  const dispatch = useAppDispatch();
  const memberId = useAppSelector((state) => state.memberAccount?.memberId);
  const memberPrograms = useAppSelector((state) => state.memberAccount?.memberPrograms);
  const memberHasAccount = useAppSelector((state) => state.memberAccount?.memberHasAccount);
  const activeMemberInfo = useAppSelector((state) => state.memberAccount?.activeMemberInfo);
  const linkedMembers = useAppSelector((state) => state.memberAccount?.linkedMembers);
  const activeMemberLoyaltyId = useAppSelector((state) => state.memberAccount?.activeMemberLoyaltyId);
  const userPermissions = useAppSelector((state) => state.memberAccount?.userPermissions);
  const hasDisabledSegment = useAppSelector((state) => state.memberAccount?.hasDisabledSegment);
  const permissions = useAppSelector((state) => state.memberAccount?.permissions);
  const { getMemberSearchConfig } = useUiConfig()

  const {
    populateMemberSegments,
    getMemberInfo,
    populateAccount,
    populateLoyaltyIds,
    getClientProfile,
    setActiveMember: setMemberActiveMember
  } = useMember();
  const { fetchUserPermissions } = useAuth();
  const { errorAlert } = useAlert();

  // Path permission mapping
  const pathPermissionMap: any = {
    'main-ui': 'MCPUI',
    'adjustment-history': 'MCP_TAB_AdjustmentHistory',
    'coupons': 'MCP_TAB_Coupon',
    'member-pricing': 'MCP_TAB_MemberPricing',
    'service-notes': 'MCP_TAB_Note',
    'point-summary': 'MCP_TAB_PointSummary',
    'preferences': 'MCP_TAB_Preference',
    'purchase-history': 'MCP_TAB_PurchaseHistory',
    'rewards': 'MCP_TAB_Reward',
    'segments': 'MCP_TAB_Segment',
    'streaks-summary': 'MCP_TAB_Streak',
    'terms-conditions': 'MCP_TAB_TermsAndConditions',
    'transfer-summary': 'MCP_TAB_TransferSummary',
    'reports': 'MCP_Reports',
    'tier-history': 'MCP_TAB_TierHistory',
    'loyalty-id': 'MCP_TAB_LoyaltyId',
    'file-uploads': 'MCP_FileUploads',
    'transaction-history': 'MCP_TAB_TransactionHistory',
    'aggregates': 'MCP_TAB_Aggregate',
    'merge-history': 'MCP_TAB_MergeHistory'
  };

  // Set member ID
  const setMemberIdValue = useCallback((id: string): void => {
    dispatch(setMemberIdAction(id));
  }, [dispatch]);

  // Set member programs
  const setMemberProgramsValue = useCallback((programs: MemberProgram[]): void => {
    dispatch(setMemberProgramsAction(programs));
  }, [dispatch]);

  // Set member has account
  const setMemberHasAccountValue = useCallback((bool: boolean): void => {
    dispatch(setMemberHasAccountAction(bool));
  }, [dispatch]);

  // Set linked members
  const setLinkedMembersValue = useCallback((linkedMembersData: Member[]): void => {
    dispatch(setLinkedMembersAction(linkedMembersData));
  }, [dispatch]);

  // Set has disabled segment
  const setHasDisabledSegmentValue = useCallback((bool: boolean): void => {
    dispatch(setHasDisabledSegmentAction(bool));
  }, [dispatch]);

  // Get member
  const getMember = useCallback((): string => {
    return memberId;
  }, [memberId]);

  // Get linked members
  const getLinkedMembers = useCallback((): Member[] => {
    return linkedMembers;
  }, [linkedMembers]);

  // Get member programs
  const getMemberPrograms = useCallback((): MemberProgram[] => {
    return memberPrograms;
  }, [memberPrograms]);

  // Get member has account
  const getMemberHasAccount = useCallback((): boolean => {
    return memberHasAccount;
  }, [memberHasAccount]);

  // Get active member info
  const getActiveMemberInfo = useCallback((): Member => {
    return activeMemberInfo;
  }, [activeMemberInfo]);

  // Set active member loyalty ID
  const setActiveMemberLoyaltyID = useCallback((id: string): void => {
    dispatch(setActiveMemberLoyaltyIdAction(id));
  }, [dispatch]);

  // Get active member loyalty ID
  const getActiveMemberLoyaltyID = useCallback((): string => {
    return activeMemberLoyaltyId;
  }, [activeMemberLoyaltyId]);

  // Set active member
  const setActiveMember = useCallback((member: Member): void => {
    dispatch(setActiveMemberInfoAction(member));
  }, [dispatch]);

  // Get active member
  const getActiveMember = useCallback((): Member => {
    return activeMemberInfo;
  }, [activeMemberInfo]);

  // Get user permissions
  const getUserPermissions = useCallback(async (): Promise<UserPermissions> => {
    try {
      let perms: any = {};
      if(userPermissions && Object.keys(userPermissions).length > 0){
        perms.permissions = userPermissions;
      }
      else {
        perms = await fetchUserPermissions();
        if (perms && perms.permissions && Object.keys(perms.permissions).length > 0) {
          dispatch(setUserPermissionsAction(perms.permissions));
        } 
      }     

      const divisionIncludedModels = [
        'AggregatePolicy', 'RewardPolicy', 'PursePolicy', 'TierPolicy',
        'Program', 'Flow', 'Rule', 'RuleFolder', 'Partner', 'Member',
        'Location', 'Product', 'Segment', 'MemberSegment',
        'ActivityHistory', 'AccrualItem', 'RedemptionItem',
        'Activity',
        'Reward', 'Offer', 'RewardUsageHistory', 'OfferUsageHistory',
        'TierHistory', 'StreakPolicy',
        'PurseHistory', 'StreakHistory', 'RuleLimt', 'StreakEventLog',
        'MemberMerge', 'MemberUnmerge', 'Note', 'Account', 'TierAdjustment'
      ];

      const divisionPermissions = sessionStorage.getItem('RCX_divisionPermissions')
        ? JSON.parse(sessionStorage.getItem('RCX_divisionPermissions') || '{}')
        : {};
      const isDivisionCheckEnabled = sessionStorage.getItem('RCX_divisionCheckEnabled') === 'true';
      const isDivisionCheckRequired = !(divisionPermissions.create && divisionPermissions.read && divisionPermissions.update && divisionPermissions.delete);

      if (isDivisionCheckRequired && isDivisionCheckEnabled) {
        Object.keys(perms.permissions).forEach(function (model) {
          if (divisionIncludedModels.indexOf(model) === -1 && !model.startsWith('MCP')) {
            return;
          }
          ['create', 'read', 'update', 'delete'].forEach(function (action) {
            if (perms.permissions[model][action] && !divisionPermissions[action]) {
              perms.permissions[model][action] = false;
            }
          });
        });
      }

      return perms.permissions || {};
    } catch (error) {
      console.error('Error fetching user permissions:', error);
      return {};
    }
  }, [fetchUserPermissions]);

  // Check if has permissions
  const hasPermissions = useCallback((perms: UserPermissions): boolean => {
    return perms && Object.keys(perms).length > 0;
  }, []);

  // Check if allowed
  const isAllowed = useCallback(async (model: string, type: 'create' | 'read' | 'update' | 'delete' = 'read'): Promise<boolean> => {
    let perms: UserPermissions = permissions || {};
    if (!Object.keys(perms).length) {
      perms = await getUserPermissions();
      dispatch(setPermissionsAction(perms));
    }
    if (!hasPermissions(perms)) {
      return false;
    }
    return !!(perms[model] && perms[model][type]);
  }, [permissions, getUserPermissions, hasPermissions, dispatch]);

  // Check for disabled segments
  const checkForDisabledSegments = useCallback(async (programs: MemberProgram[]): Promise<void> => {
    let memberIds: string[] = [];
    programs.forEach(x => {
      x.memberIds.forEach(id => {
        if (Array.isArray(id)) {
          memberIds = memberIds.concat(id);
        } else {
          memberIds.push(id);
        }
      });
    });
    memberIds = [...new Set(memberIds)];

    const params = {
      query: JSON.stringify({
        member: { $in: memberIds }
      }),
      populate: JSON.stringify([{ path: 'segment' }]),
      sort: JSON.stringify({ createdAt: -1 })
    };

    try {
      const segments = await populateMemberSegments(params);
      segments.forEach((segment: any) => {
        if (segment.segment.name.toLowerCase().indexOf('disabled') > -1) {
          setHasDisabledSegmentValue(true);
        }
      });
    } catch (err: any) {
      const errMsg = err.errorMessage || 'Error while fetching Member Segments';
      errorAlert(errMsg);
    }
  }, [populateMemberSegments, setHasDisabledSegmentValue, errorAlert]);

  // Fetch member account
  const fetchMemberAccount = useCallback(async (memberIdValue: string, perms: UserPermissions): Promise<Account[]> => {
    const params: any = {
      populate: JSON.stringify([{ path: "members.program", select: "name" }, { path: "members.member" }])
    };
    params['query'] = JSON.stringify({ 'members.member': memberIdValue });
    let account: Account[];
    try {
      if (perms['Account'] && perms['Account'].read) {
        account = await populateAccount(params);
      } else {
        account = [];
      }
    } catch (error: any) {
      account = [];
      const errorMessage = error.errorMessage || 'Error while fetching Account Info';
      errorAlert(errorMessage);
    }
    return account;
  }, [populateAccount, errorAlert]);

  // Fetch member info
  const fetchMemberInfo = useCallback(async (memberIdValue: string): Promise<Member> => {
    const params = {
      populate: JSON.stringify([{ path: "program" }])
    };
    let memberInfo: Member;
    try {
      memberInfo = await getMemberInfo(memberIdValue, params);
    } catch (error: any) {
      memberInfo = {} as Member;
      const errorMessage = error.errorMessage || 'Error while fetching Member Info';
      errorAlert(errorMessage);
    }
    return memberInfo;
  }, [getMemberInfo, errorAlert]);

  // Fetch loyalty info
  const fetchLoyaltyInfo = useCallback(async (memberIdValue: string, currentActiveMemberInfo?: Member): Promise<void> => {
    const params: any = {};
    let defaultLid: string | null = null;
    let cardTypes = (await getMemberSearchConfig())["card-types"];
    params['query'] = JSON.stringify({ memberId: memberIdValue });

    // Use passed member info or fall back to state
    const memberInfo = currentActiveMemberInfo || activeMemberInfo;

    try {
      const membersLoyaltyInfo = await populateLoyaltyIds(params);
      if (membersLoyaltyInfo && membersLoyaltyInfo.length) {
        let updatedMemberInfo = { ...memberInfo };
        membersLoyaltyInfo.forEach((lid: LoyaltyInfo) => {
          if (lid.primary && lid.status === 'Active') {
            defaultLid = lid.loyaltyId;
          }
          if (lid.memberId === memberInfo._id && lid.primary && lid.status === 'Active') {
            if (lid.name === cardTypes.altLid) {
              updatedMemberInfo.altID = lid.loyaltyId;
            }
            if (lid.name === cardTypes.lid) {
              updatedMemberInfo.loyaltyID = lid.loyaltyId;
            }
          }
        });
        if (!updatedMemberInfo.altID && !updatedMemberInfo.loyaltyID && cardTypes.defaultToFirst) {
          updatedMemberInfo.loyaltyID = membersLoyaltyInfo[0].loyaltyId;
        }
        
        // Update state with all changes at once
        dispatch(setActiveMemberInfoAction(updatedMemberInfo));
        dispatch(setActiveMemberInfoAction(JSON.parse(JSON.stringify(updatedMemberInfo))));
        
        const id = (updatedMemberInfo.loyaltyID || updatedMemberInfo.altID);
        if (id) {
          dispatch(setActiveMemberLoyaltyIdAction(id));
          const sinfo = {}; // This should come from auth service
          if (sinfo && (sinfo as any).CP_APP !== 'RCX') {
            try {
              const cp = await getClientProfile({ query: JSON.stringify({ loyaltyId: id }) });
              if (cp && cp[0]) {
                setMemberActiveMember(cp[0]);
                if (!cp[0]._id) {
                  dispatch(setActiveMemberInfoAction({ ...updatedMemberInfo, ...cp[0] }));
                  dispatch(setActiveMemberInfoAction({ ...updatedMemberInfo, ...cp[0] }));
                }
              }
            } catch (error) {
              console.error('Error fetching client profile:', error);
            }
          }
        } else {
          dispatch(setActiveMemberLoyaltyIdAction(defaultLid || ''));
        }
      }
    } catch (error: any) {
      const errorMessage = error.errorMessage || 'Error while fetching Loyalty Info';
      errorAlert(errorMessage);
    }
  }, [populateLoyaltyIds, activeMemberInfo, setActiveMember, setActiveMemberLoyaltyID, getClientProfile, setMemberActiveMember, errorAlert, getMemberSearchConfig]);


  // Generate program details
  const generateProgramDetails = useCallback(async (memberIdValue: string, fetchSegments = false): Promise<{ member: Member | null; programs: MemberProgram[]; linkedMembers: Member[] }> => {
    try {
      const perms = await getUserPermissions();
      const memberAccount = await fetchMemberAccount(memberIdValue, perms);
      const ignoreActive = false; // This should come from UI config
      let memberProgramsData: MemberProgram[] = [];
      let memberIDs: string[][] = [];
      let memberProgramIds: string[] = [];
      let stopOne = false;
      let memberMap: Record<string, Member[]> = {};
      let currentMember: any = null;
      let currentActiveMember: Member | null = null;

      memberAccount && memberAccount.forEach((account: Account) => {
        account.members.forEach(m => {
          if (m.member && m.program) {
            if (memberMap[m.program._id]) {
              memberMap[m.program._id].push({ ...m.member, program: m.program._id });
            } else {
              memberMap[m.program._id] = [{ ...m.member, program: m.program._id }];
            }
            let memberProgram: MemberProgram = {
              memberIds: [[m.member._id]],
              programIds: [m.program._id],
              programName: m.program.name,
              programDesc: m.program.desc
            };
            if (m.member._id === memberIdValue) {
              currentMember = { ...m.member, program: m.program._id };
            }
            if (m.member._id === account.activeMember && !ignoreActive) {
              currentActiveMember = m.member;
              dispatch(setActiveMemberInfoAction(m.member));
            } else if (m.member._id === memberIdValue && ignoreActive) {
              currentActiveMember = m.member;
              dispatch(setActiveMemberInfoAction(m.member));
            }
            let index = memberProgramIds.indexOf(m.program._id);
            if (index !== -1) {
              memberIDs[index].push(m.member._id);
              memberProgramsData[index].memberIds[0].push(m.member._id);
              stopOne = true;
            } else {
              memberIDs.push([m.member._id]);
              memberProgramIds.push(m.program._id);
              memberProgramsData.push(memberProgram);
            }
          }
        });
      });

      const linkedMembersData = (currentMember && memberMap[currentMember.program]) || [];
      setLinkedMembersValue(linkedMembersData);

      if (memberProgramIds.length > 1) {
        memberProgramsData.unshift({
          memberIds: memberIDs,
          programIds: memberProgramIds,
          programName: 'ALL',
          programDesc: 'ALL',
          active: true
        });
        setMemberHasAccountValue(true);
      } else if (!stopOne) {
        memberProgramsData = [];
        let memberInfo: any = await fetchMemberInfo(memberIdValue);
        const memberInfoCopy = JSON.parse(JSON.stringify(memberInfo));
        currentActiveMember = memberInfoCopy;
        dispatch(setActiveMemberInfoAction(memberInfoCopy));
        memberProgramsData.push({
          memberIds: [[memberIdValue]],
          programIds: [memberInfo.program._id],
          programName: memberInfo.program.name,
          programDesc: memberInfo.program.desc,
          active: true
        });
        setMemberHasAccountValue(false);
      }

      if (memberProgramsData.length && !memberProgramsData.find(p => p.active)) {
        memberProgramsData[0].active = true;
      }

      setMemberProgramsValue(memberProgramsData);
      setMemberIdValue(memberIdValue);
      
      // Pass the current active member to fetchLoyaltyInfo to avoid stale closure
      if (currentActiveMember) {
        await fetchLoyaltyInfo(memberIdValue, currentActiveMember);
      }

      if (fetchSegments && perms['MemberSegment'] && perms['MemberSegment'].read) {
        checkForDisabledSegments(memberProgramsData);
      }
      
      return { member: currentActiveMember, programs: memberProgramsData, linkedMembers: linkedMembersData };
    } catch (error) {
      console.error('Error generating program details:', error);
      return { member: null, programs: [], linkedMembers: [] };
    }
  }, [getUserPermissions, fetchMemberAccount, fetchMemberInfo, setLinkedMembersValue, setMemberHasAccountValue, dispatch, setMemberProgramsValue, setMemberIdValue, fetchLoyaltyInfo, checkForDisabledSegments]);

  // Fetch loyalty info async
  const fetchLoyaltyInfoAsync = useCallback(async (members: string | string[], isArray = false): Promise<any> => {
    if (!Array.isArray(members)) {
      members = [members];
    } else {
      isArray = true;
    }
    try {
      const cardTypes = { lid: 'loyaltyId', altLid: 'altId', defaultToFirst: true }; // This should come from UI config
      const membersLoyaltyInfo = await populateLoyaltyIds({ query: JSON.stringify({ memberId: { $in: members } }) });
      let loyaltyMap: Record<string, any> = {};
      if (membersLoyaltyInfo && membersLoyaltyInfo.length) {
        members.forEach(member => {
          let loyaltyInfo: any = {};
          let loyaltyIds = membersLoyaltyInfo.filter((lid: LoyaltyInfo) => lid.memberId === member && lid.primary && lid.status === 'Active');
          loyaltyIds.forEach((lid: LoyaltyInfo) => {
            if (lid.name === cardTypes.altLid) {
              loyaltyInfo['altID'] = lid.loyaltyId;
            }
            if (lid.name === cardTypes.lid) {
              loyaltyInfo['loyaltyID'] = lid.loyaltyId;
            }
          });
          if (!loyaltyInfo.altID && !loyaltyInfo.loyaltyID && cardTypes.defaultToFirst) {
            loyaltyInfo.loyaltyID = membersLoyaltyInfo[0].loyaltyId;
          }
          loyaltyMap[member] = loyaltyInfo;
        });
      }
      if (isArray) {
        return loyaltyMap;
      } else {
        return loyaltyMap.hasOwnProperty(members[0]) ? loyaltyMap[members[0]] : {};
      }
    } catch (error: any) {
      error.errorMessage = error.errorMessage || 'Error while fetching Loyalty Info';
      throw error;
    }
  }, [populateLoyaltyIds]);

  return {
    memberId,
    memberPrograms,
    memberHasAccount,
    activeMemberInfo,
    linkedMembers,
    activeMemberLoyaltyId,
    userPermissions,
    hasDisabledSegment,
    permissions,
    pathPermissionMap,
    setMemberIdValue,
    setMemberProgramsValue,
    setMemberHasAccountValue,
    setLinkedMembersValue,
    setHasDisabledSegmentValue,
    getMember,
    getLinkedMembers,
    getMemberPrograms,
    getMemberHasAccount,
    getActiveMemberInfo,
    setActiveMemberLoyaltyID,
    getActiveMemberLoyaltyID,
    setActiveMember,
    getActiveMember,
    getUserPermissions,
    hasPermissions,
    isAllowed,
    checkForDisabledSegments,
    generateProgramDetails,
    fetchMemberInfo,
    fetchMemberAccount,
    fetchLoyaltyInfo,
    fetchLoyaltyInfoAsync
  };
};
