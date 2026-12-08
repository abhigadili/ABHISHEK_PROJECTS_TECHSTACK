import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { 
  Box,
  Typography,
  Button,
} from '@lm-org/rds';
import {
  Share as ShareIcon,
  CallSplit as CallSplitIcon,
  Link as LinkIcon,
  LinkOff as LinkOffIcon,
  Cancel as CancelIcon
} from '@mui/icons-material';
import moment from 'moment';
import _ from 'lodash';
import { useSidenav } from '../../../contexts/SidenavContext';
import Banner from '../../../shared/layout/banner/Banner';
import DynamicDashboard from '../../../shared/layout/dynamic-dashboard/DynamicDashboard';
import DynamicForm from '../../../shared/layout/dynamic-form/DynamicForm';
import MergeAccounts from '../merge-accounts/MergeAccounts';
import LinkedAccounts from '../linked-accounts/LinkedAccounts';
import DialogBox from '../../../shared/layout/dialog-box/DialogBox';
import { useAuth, useAlert, useMember, useMemberAccount,  useUiConfig, useUtils, useDynamicPipe } from '@/hooks';

const AccountSummary: React.FC = () => {
  const { id: memberId } = useParams<{ id: string }>();
  
  const { showAlert } = useAlert();
  const { 
    populateMember, 
    populateNotes, 
    populateAccount, 
    populateLoyaltyIds,
    updateMember,
    memberActivity,
    unMergeMember,
    unlinkMember,
    getVictim,
    getMemberInfo
  } = useMember();
  const { 
    generateProgramDetails, 
    getActiveMemberInfo, 
    getLinkedMembers, 
    fetchLoyaltyInfoAsync,
    getUserPermissions
  } = useMemberAccount();
  const { getListViewConfig, getRecordConfig, getZeroDecConf, getChildConfig } = useUiConfig();
  const { getUser, getServerInfo } = useAuth();
  const { openSidenav, setSidenavContent, closeSidenav } = useSidenav();
  const { fetchProfile, getTierDisplayName, fetchTierNameEnums } = useUtils();
  const { currency: formatCurrency, number: formatNumber } = useDynamicPipe();
  
  // Helper function to get multiplication count
  const getMultiplicationCount = (base: number, multiplier: number): number => {
    let count = 0;
    let temp = multiplier;
    while (temp % base === 0 && temp > 0) {
      temp = temp / base;
      count++;
    }
    return count;
  };
  
  // State
  const [memberData, setMemberData] = useState<any>(null);
  const [memberInfo, setMemberInfo] = useState<any>(null);
  const [tableData, setTableData] = useState<any>({
    memberPurses: [],
    notes: [],
    linkedMember: [],
    linkedValues: {},
    nonLinkedValues: {},
    memberIsLinked: false,
    showLinkedMember: false
  });
  const [permissions, setPermissions] = useState<any>({});
  const [permissionsLoaded, setPermissionsLoaded] = useState<boolean>(false);
  const [config, setConfig] = useState<any>(null);
  const [fetchSegments, setFetchSegments] = useState<boolean>(true);
  const [tierLevelNamesForNever, setTierLevelNamesForNever] = useState<string[]>([]);
  const [disablePreview, setDisablePreview] = useState<boolean>(false);
  const [showLinkButton, setShowLinkButton] = useState<boolean>(false);
  const [showUnlinkButton, setShowUnlinkButton] = useState<boolean>(false);
  const [showUnmergeBtn, setShowUnmergeBtn] = useState<boolean>(false);
  const [showMemberUnmergeBtn, setShowMemberUnmergeBtn] = useState<boolean>(false);
  const [linkedMembersLen, setLinkedMembersLen] = useState<number>(0);
  const [showUnlinkBtn, setShowUnlinkBtn] = useState<boolean>(false);
  const [victimDetails, setVictimDetails] = useState<any>(null);
  const [statusTitle, setStatusTitle] = useState<string>('');
  const [canPreviewTitle, setCanPreviewTitle] = useState<string>('');
  const [unmergeDialogOpen, setUnmergeDialogOpen] = useState<boolean>(false);
  const [unmergeRecordData, setUnmergeRecordData] = useState<any[]>([]);
  const [unlinkDialogOpen, setUnlinkDialogOpen] = useState<boolean>(false);
  const [linkedMembersData, setLinkedMembersData] = useState<any[]>([]);
  const [formRefKey, setFormRefKey] = useState<string>('');
  const [isTransferEnabled, setIsTransferEnabled] = useState<boolean>(false);
  const [configurations, setConfigurations] = useState<any>({});
  const [tabName, setTabName] = useState<string>('Account Summary');
  const [mergeAccountsDrawerOpen, setMergeAccountsDrawerOpen] = useState<boolean>(false);
  
  // Create a ref to store fetchMemberInfo function
  const fetchMemberInfoRef = React.useRef<(() => Promise<void>) | null>(null);

  // Handlers
  const handlers: any = {
    changeToggle: useCallback((showLinked: boolean, pursesToShow: string[]) => {
      const pursesToDisplay = showLinked 
        ? Object.values(tableData.linkedValues) 
        : Object.values(tableData.nonLinkedValues);
      
      const filteredPurses = pursesToDisplay.filter((purse: any) => 
        pursesToShow.includes(purse.name)
      );
      
      setTableData((prev: any) => ({
        ...prev,
        memberPurses: filteredPurses
      }));
    }, [tableData.linkedValues, tableData.nonLinkedValues]),
    
    getFormattedValue: useCallback((purse: any, value: any, field: any, property: any) => {
      if (field === "dollarValue") {
        return formatCurrency(purse.dollarValue, { locale: 'en-US' }, {}, getZeroDecConf());
      }
      
      const currencyCode = purse.policyId && purse.policyId.ext && purse.policyId.ext.ptsCurrCode;
      let decimalsConf = getZeroDecConf();
      
      if (property?.applyDecFromMul && purse.policyId && purse.policyId.ptMultiplier && purse.policyId.ptMultiplier % 10 === 0) {
        const mulCount = getMultiplicationCount(10, purse.policyId.ptMultiplier);
        decimalsConf = `1.${mulCount}-${mulCount}`;
      }
      
      if (currencyCode) {
        return formatCurrency(value, { locale: 'en-US', subType: 'currencyCode' }, { currencyCode }, decimalsConf);
      }
      
      if (property?.applyDecFromMul && purse.policyId && purse.policyId.ptMultiplier && purse.policyId.ptMultiplier % 10 === 0) {
        if (property.roundUpTo >= 0) {
          return formatNumber(value, 'en-US', `1.0-${property.roundUpTo}`);
        }
        return value.toFixed(getMultiplicationCount(10, purse.policyId.ptMultiplier));
      }
      
      return formatNumber(value, 'en-US', decimalsConf);
    }, [formatCurrency, formatNumber, getZeroDecConf, getMultiplicationCount]),
    
    fetchMemberinfo: useCallback(async () => {
      // Call fetchMemberInfo function via ref
      if (fetchMemberInfoRef.current) {
        await fetchMemberInfoRef.current();
      }
    }, []),
    
    unlinkMember: useCallback(async (row: any) => {
      try {
        const params = {
          query: JSON.stringify({ 'members.memberId': row.memberId })
        };
        
        await unlinkMember(params);
        
        const accountParams = {
          query: JSON.stringify({ 'members.member': memberId })
        };
        
        const linkedAccounts = await populateAccount(accountParams);
        
        if (linkedAccounts && !linkedAccounts.length) {
          setShowUnlinkBtn(false);
          setLinkedMembersLen(0);
        }
        if (linkedAccounts && linkedAccounts.length) {
          setShowUnlinkBtn(true);
          setLinkedMembersLen(linkedAccounts[0].members.length);
        }
        
        setUnlinkDialogOpen(false);
        showAlert('Member unlinked successfully', 'success');
      } catch (err: any) {
        console.error(err);
        const errorMessage = err.errorMessage || 'Member unlink failed';
        showAlert(errorMessage, 'error');
      }
    }, [memberId, unlinkMember, populateAccount, showAlert, closeSidenav])
  };

  // Utility functions
  const getLockedPoints = (purse: any): number => {
    let lockedPoints = 0;
    purse.lockedPoints?.forEach((ele: any) => {
      if (new Date(ele.lockedTillDate).getTime() > new Date().getTime()) {
        lockedPoints += ele.points;
      }
    });
    return lockedPoints;
  };

  const getBalance = (purse: any, field: string): number => {
    const sign = (purse.policyId && purse.policyId.reverseSign) ? -1 : 1;
    let baseValue = 0;
    let balance = ((purse[field] || baseValue) / (((purse.policyId && purse.policyId.ptMultiplier) || 1) * sign));
    return balance;
  };

  /**
   * Process primary tier to update display name with mapping if available
   */
  const processPrimaryTier = (memberDataToProcess: any): void => {
    if (!memberDataToProcess.primaryTier || !isTransferEnabled) {
      return;
    }

    const primaryTier = memberDataToProcess.primaryTier;
    
    // Update current tier level name using enum mapping
    if (primaryTier.level?.name) {
      const displayName = getTierDisplayName(primaryTier.level.name);
      if (displayName) {
        memberDataToProcess.primaryTier.level.name = displayName;
      }
    }

    // Update previous tier level name if it exists using enum mapping
    if (primaryTier.prevLevelName) {
      const prevDisplayName = getTierDisplayName(primaryTier.prevLevelName);
      if (prevDisplayName) {
        memberDataToProcess.primaryTier.prevLevelName = prevDisplayName;
      }
    }
  };

  const getLinkedMemberDetails = async (memberAccountInfo: any[]) => {
    const filteredAccountInfo = memberAccountInfo.filter(member => {
      return memberId !== member._id;
    });
    
    let allLinkedIds = filteredAccountInfo.map(member => member._id);
    const linkedMembers: any[] = [];
    
    try {
      const loyaltyInfo = await fetchLoyaltyInfoAsync(allLinkedIds);
      if (!_.isEmpty(loyaltyInfo)) {
        for (let member in loyaltyInfo) {
          const lidObj = loyaltyInfo[member];
          const loyaltyId = lidObj.loyaltyID || lidObj.altID;
          if (loyaltyId) {
            const profileParams = {
              populate: JSON.stringify([{path: 'program', select: 'name'}, {path: 'purses.policyId'}]),
              query: JSON.stringify({loyaltyId})
            };
            
            const {members: memberProfiles} = await fetchProfile(profileParams);
            const currentMember = memberProfiles && memberProfiles.length && memberProfiles[0];
            
            const linkedObj: any = {
              firstName: currentMember && currentMember.firstName || '',
              lastName: currentMember && currentMember.lastName || '',
              loyaltyId: loyaltyId,
              memberId: currentMember && currentMember._id || ''
            };
            
            linkedMembers.push(linkedObj);
          }
        }
      }
      
      setTableData((prev: any) => ({
        ...prev,
        linkedMember: linkedMembers
      }));
    } catch (err: any) {
      const errMsg = err.errorMessage || 'Unable to fetch linked member';
      showAlert(errMsg, 'error');
    }
  };

  const getVictimFunc = async () => {
    try {
      const victim = await getVictim(memberId!, {});
      if (victim && Object.keys(victim).length) {
        setShowUnmergeBtn(true);
        setVictimDetails(victim);
      } else {
        setShowUnmergeBtn(false);
      }
    } catch (error) {
      console.error('Error fetching victim details:', error);
      setShowUnmergeBtn(false);
    }
  };

  const getRecentNotes = async () => {
    try {
      const params = {
        populate: JSON.stringify([{path:'createdBy', model: 'User', select:{ email:1, login:1}}]),
        query: JSON.stringify({memberId: memberId})
      };
      
      const notes = await populateNotes(params);
      
      if (!notes || notes.length === 0) {
        return [];
      }
      
      const sortedNotes = notes.sort((a: any, b: any) => 
        a.updatedAt < b.updatedAt ? 1 : -1
      );
      
      const recentNotes = sortedNotes.slice(0, 4);
      
      return recentNotes;
    } catch (error) {
      console.error('Error fetching notes:', error);
      return [];
    }
  };

  const prepareActivity = useCallback((member: string) => {
    const currentDate = moment(new Date()).format('YYYY-MM-DDTHH:mm:ss.SSS');
    const activity = Object.assign({}, config?.['activity-template'], {
      memberID: member,
      externalTxnId: 'mcpDblAdj-' + getUser('_id') + '-' + currentDate,
      date: currentDate
    });
    activity.value = 0;
    return activity;
  }, [config, getUser]);

  const fetchMemberInfo = useCallback(async () => {
    try {
      const { member, linkedMembers: linkedMembersData } = await generateProgramDetails(memberId!, fetchSegments);
      if (!member) {
        showAlert('Failed to fetch member information', 'error');
        return;
      }
      // Use linkedMembers from the return value instead of getLinkedMembers() to avoid timing issues
      const linkedMembers = linkedMembersData || [];
      const linkedMembersLength = linkedMembers.length;
      const memberIsLinked = linkedMembers.length > 1;
      
      setLinkedMembersLen(linkedMembersLength);
      setShowUnlinkBtn(memberIsLinked);
      
      let allIds: string[] = [];
      if (memberIsLinked) {
        allIds = linkedMembers.map((member: any) => member._id);
        await getLinkedMemberDetails(linkedMembers);
      } else {
        allIds.push(member._id);
      }
      
      const params = {
        populate: JSON.stringify([{path: "program", select: "name enrollSettings"}, {path: "purses.policyId"}]),
        query: JSON.stringify({ _id: { $in: allIds } })
      };
      
      let memberDataArray: any;
      let loyaltyInfo: any;
      
      try {
        loyaltyInfo = await fetchLoyaltyInfoAsync(member._id);
        const loyaltyId = loyaltyInfo.loyaltyID || loyaltyInfo.altID;
        
        const profileParams = {
          populate: JSON.stringify([{path: 'program', select: 'name'}, {path: 'purses.policyId'}]),
          query: JSON.stringify({loyaltyId})
        };
        const {members: memberProfiles} = await fetchProfile(profileParams);
        const currentMember = memberProfiles && memberProfiles.length && memberProfiles[0];
        
        memberDataArray = await populateMember(params);
        setIsTransferEnabled(memberDataArray[0]?.program?.enrollSettings?.translateTierNames || false);
        
        if (currentMember) {
          const currentMemberIndex = memberDataArray.findIndex((m: any) => m._id === currentMember._id);
          if (currentMemberIndex !== -1) {
            memberDataArray[currentMemberIndex] = currentMember;
          }
        }
      } catch (err: any) {
        const errMsg = err.errorMessage || 'Unable to fetch member purses';
        showAlert(errMsg, 'error');
        memberDataArray = [];
      }
      
      // Process purses
      const purses: any[] = [];
      memberDataArray.forEach((member: any) => {
        const memberPurses = member.purses.map((purse: any) => ({ ...purse, member: member._id }));
        let deferredDebits = member.purses.find((a: any) => a.name === 'Deferred Debits');
        let rewardsPoints = member.purses.find((b: any) => b.name === 'Rewards Points');
        
        if (rewardsPoints) {
          rewardsPoints.dollarValue = Math.trunc(rewardsPoints.availBalance) / 100;
        }
        if (deferredDebits && rewardsPoints) {
          rewardsPoints.balance -= deferredDebits.balance;
          rewardsPoints.accruedPoints -= deferredDebits.accruedPoints;
          rewardsPoints.redeemedPoints -= deferredDebits.redeemedPoints;
        }
        
        if (memberPurses && memberPurses.length) {
          purses.push(...memberPurses.filter((p: any) => {
            return (p && p.policyId && !(p.policyId.ext && p.policyId.ext.hideInMCP));
          }));
        }
      });
      
      // Process purse balances
      let linkedPurseMap: Record<string, any> = {};
      let nonLinkedPurseMap: Record<string, any> = {};
      let nonLinkedValues: any[] = [];
      let linkedValues: any[] = [];
      
      purses.forEach((purse: any) => {
        let policyId: any = purse.policyId && purse.policyId._id && purse.policyId._id.toString();
        const lockedPoints = getLockedPoints(purse);
        
        if (purse.dollarValue) {
          purse.dollarValue -= lockedPoints;
        }
        purse.availBalance -= lockedPoints;
        
        if (!linkedPurseMap[policyId] && !nonLinkedPurseMap[policyId]) {
          if (!(purse.policyId.ext && purse.policyId.ext.sortOrderInMCP)) {
            if (!(purse && purse.policyId && purse.policyId.ext)) {
              purse.policyId.ext = {};
            }
            purse.policyId.ext.sortOrderInMCP = purses.length;
          }
          
          const purseData: any = {
            name: purse.name,
            policyId: purse.policyId,
            _id: purse._id,
            balance: 0,
            availBalance: 0,
            pendingBalance: 0,
            dollarValue: 0,
            accruedPoints: 0
          };
          
          linkedPurseMap[policyId] = { ...purseData };
          nonLinkedPurseMap[policyId] = { ...purseData };
        }
        
        if (purse.member === member._id) {
          nonLinkedPurseMap[policyId].balance = getBalance(purse, 'balance');
          nonLinkedPurseMap[policyId].availBalance = getBalance(purse, 'availBalance');
          nonLinkedPurseMap[policyId].pendingBalance = (nonLinkedPurseMap[policyId].balance - nonLinkedPurseMap[policyId].availBalance);
          nonLinkedPurseMap[policyId].dollarValue += getBalance(purse, 'dollarValue');
          nonLinkedPurseMap[policyId].accruedPoints = getBalance(purse, 'accruedPoints');
          nonLinkedValues = Object.values(nonLinkedPurseMap);
        }
        
        if (memberIsLinked) {
          linkedPurseMap[policyId].balance += getBalance(purse, 'balance');
          linkedPurseMap[policyId].availBalance += getBalance(purse, 'availBalance');
          linkedPurseMap[policyId].dollarValue += getBalance(purse, 'dollarValue');
          linkedPurseMap[policyId].pendingBalance = (linkedPurseMap[policyId].balance - linkedPurseMap[policyId].availBalance);
          linkedPurseMap[policyId].accruedPoints += getBalance(purse, 'accruedPoints');
          linkedValues = Object.values(linkedPurseMap);
        }
      });
      
      let recentNotes: any[] = [];
      const hasNotesPermission = permissions.mcpNotes?.read;
      
      if (hasNotesPermission) {
        recentNotes = await getRecentNotes();
      }
      
      const finalPurses = memberIsLinked ? linkedValues : nonLinkedValues;
      
      const finalMemberData = memberDataArray.find((mem: any) => mem._id === member._id);
      
      // Set status title
      const newStatusTitle = (finalMemberData && finalMemberData.status === 'Active') ? 'Set Inactive Member' : 'Set Active Member';
      setStatusTitle(newStatusTitle);
      
      // Set can preview title
      const newCanPreviewTitle = (finalMemberData && !finalMemberData.canPreview) ? 'Set Preview Flag' : 'Unset Preview Flag';
      setCanPreviewTitle(newCanPreviewTitle);
      
      if (finalMemberData) {
        // finalMemberData.loyaltyID = loyaltyInfo.loyaltyID;
        finalMemberData.altID = loyaltyInfo.altID;
        const tiersData = finalMemberData['tiers'];
        
        if (tiersData) {
          const tiers = config?.multipleTiers;
          if (tiers) {
            finalMemberData['primaryTier'] = tiersData.find((tier: any) => tier.name === tiers.primary && tier.primary);
            finalMemberData['secondaryTier'] = tiersData.find((tier: any) => tier.name === tiers.secondary);
          } else {
            finalMemberData['primaryTier'] = tiersData.find((tier: any) => tier.primary);
          }
          
          if (finalMemberData.primaryTier && 
            (tierLevelNamesForNever.includes(finalMemberData.primaryTier.level.name) || 
             new Date(finalMemberData.primaryTier.requalsOn).getFullYear() >= 2999)) {
            finalMemberData.primaryTier.requalsOn = 'Never';
          }
          
          if (finalMemberData.secondaryTier &&
            (tierLevelNamesForNever.includes(finalMemberData.secondaryTier.level.name) ||
             new Date(finalMemberData.secondaryTier.requalsOn).getFullYear() >= 2999)) {
            finalMemberData.secondaryTier.requalsOn = 'Never';
          }
          
          // Fetch tier name enums and update primary tier display name
          await fetchTierNameEnums(isTransferEnabled);
          processPrimaryTier(finalMemberData);
        }
        
        if (config?.hardCodeStatus) {
          finalMemberData['status'] = config.hardCodeStatus;
        }
      }
      
      const newTableData = {
        ...tableData,
        linkedValues: memberIsLinked ? linkedValues : {},
        nonLinkedValues: nonLinkedValues,
        memberIsLinked: memberIsLinked,
        showLinkedMember: memberIsLinked,
        memberPurses: finalPurses,
        notes: recentNotes
      };
      
      setTableData(newTableData);
      
      setMemberData({ ...finalMemberData, tableData: newTableData });
      
      // Handle special flags and double point adjustment
      const sinfo = getServerInfo();
      let createPermission = permissions && permissions.activity && permissions.activity.create;
      if (createPermission && sinfo && sinfo.SPECIAL_FLAGS && sinfo.SPECIAL_FLAGS.indexOf('postDblAct') !== -1) {
        let dblPtAct = finalMemberData && finalMemberData.ext && finalMemberData.ext.dblPtAdjDate;
        let purseBalance = finalMemberData.purses?.some((purse: any) => 
          (purse.name === "US Points" || purse.name === "CA Points") && purse.balance > 0
        );
        
        if (!dblPtAct && purseBalance) {
          const activityParams = prepareActivity(memberId!);
          try {
            const activity = await memberActivity(activityParams);
            if (activity && activity.data.status === "Processed") {
              const memberParams = {
                populate: JSON.stringify([{path: "program"}])
              };
              const updatedMemberData = await getMemberInfo(memberId!, memberParams);
              // Preserve tableData when updating memberData
              setMemberData({ ...updatedMemberData, tableData: memberData?.tableData || tableData });
            }
          } catch (error: any) {
            showAlert(error.errorMessage, 'error');
          }
        }
      }
      
      } catch (error) {
        console.error('Error fetching member info:', error);
        showAlert('Failed to fetch member information', 'error');
      }
    }, [memberId, fetchSegments, permissions, config, tierLevelNamesForNever, generateProgramDetails, getLinkedMembers, fetchLoyaltyInfoAsync, fetchProfile, populateMember, getLockedPoints, getBalance, getRecentNotes, showAlert, getServerInfo, memberActivity, getMemberInfo, getUser, prepareActivity]);
  
  // Set ref to fetchMemberInfo
  React.useEffect(() => {
    fetchMemberInfoRef.current = fetchMemberInfo;
  }, [fetchMemberInfo]);

  const updateCanPreview = async () => {
    try {
      const updateObj = {
        canPreview: !memberData?.canPreview
      };
      
      const result = await updateMember(updateObj, memberId!);
      if (result.canPreview !== memberData?.canPreview) {
        const msg = result.canPreview ? 'enabled' : 'disabled';
        showAlert(`Can Preview ${msg} successfully`, 'success');
      }
      await fetchMemberInfo();
    } catch (error) {
      console.error('Error updating can preview:', error);
      showAlert('Failed to update preview status', 'error');
    }
  };

  const updateMemberStatus = async () => {
    try {
      const member = getActiveMemberInfo();
      const loyaltyInfo = await fetchLoyaltyInfoAsync(member._id);
      const loyaltyId = loyaltyInfo.loyaltyID || loyaltyInfo.altID;
      const couponCode = (memberData && memberData.status === 'Active') ? 'Inactive' : 'Active';
      const prefix = config.statusUpdateBtn?.extTxnPrefix;
      const currentDate = moment(new Date()).format('YYYY-MM-DDTHH:mm:ss.SSS');
      
      const activityPayload = config.activityPayload;
      if (activityPayload) {
        const activity = Object.assign({}, config.activityPayload, {
          "date": currentDate,
          "couponCode": couponCode,
          "loyaltyID": loyaltyId,
          "memberID": member._id,
          "externalTxnId": prefix + getUser('_id') + '-' + currentDate
        });
        
        await memberActivity(activity, 'persist=true');
        showAlert(`Request sent successfully for updating the member status to ${couponCode}`, 'success');
        await fetchMemberInfo();
      }
    } catch (err: any) {
      showAlert(err.errorMessage || 'Unable to send request for member status update', 'error');
    }
  };

  const handleUnlinkMember = async () => {
    try {
      const params = {
        populate: JSON.stringify([{ path: 'members.program', select: 'name' }, { path: 'members.member' }]),
        query: JSON.stringify({ 'members.member': memberId })
      };
      
      const linkedAccounts = await populateAccount(params);
      if (!linkedAccounts[0]) {
        return;
      }
      
      const mIds = linkedAccounts[0].members
        .filter((mem: any) => mem.member._id.toString() !== memberId!.toString())
        .map((m: any) => m.member._id.toString());
      
      const lidParams = {
        query: JSON.stringify({ memberId: { $in: mIds } })
      };
      
      const loyaltyIds = await populateLoyaltyIds(lidParams);
      if (!loyaltyIds) {
        return;
      }
      
      const linkedMembersDataArray = linkedAccounts[0].members
        .filter((m: any) => m.member._id !== memberId)
        .map((m: any) => {
          const lid = loyaltyIds.find((lid: any) => lid.memberId.toString() === m.member._id.toString())?.loyaltyId;
          return {
            memberId: m.member._id.toString(),
            program: m.program.name,
            firstName: m.member.firstName,
            lastName: m.member.lastName,
            loyaltyId: lid
          };
        });
      
      setLinkedMembersData(linkedMembersDataArray);
      setUnlinkDialogOpen(true);
    } catch (error: any) {
      console.error(error);
      const errorMessage = error.errorMessage || 'Unable to unlink member';
      showAlert(errorMessage, 'error');
    }
  };

  const unMergeMemberFunc = async () => {
    await getVictimFunc();
    const recordConfig = getRecordConfig('account-summary');
    const recordData: Array<{name: string, value: string}> = [];
    
    recordConfig && recordConfig.data.forEach((cfg: any) => {
      let fieldValue = victimDetails?.victim?.[cfg.field] || 'Unknown';
      if (cfg.field === 'loyaltyID' && victimDetails?.loyaltyIds) {
        fieldValue = victimDetails.loyaltyIds.map((item: any) => item.loyaltyId).join(', ');
      } else if (cfg.field === 'loyaltyID') {
        fieldValue = victimDetails?.victim?.[cfg.field] || 'Unknown';
      }
      recordData.push({
        name: cfg.label,
        value: fieldValue
      });
    });
    
    setUnmergeRecordData(recordData);
    setUnmergeDialogOpen(true);
  };

  const confirmUnmerge = async () => {
    try {
      const params = { survivorId: memberId };
      const res = await unMergeMember(params);
      
      setTimeout(() => {
        fetchMemberInfo();
      }, 5000);
      
      showAlert('Member Unmerge Success', 'success');
      
      const mergetrailRes = await getVictim(memberId!, { returnType: 'array', limit: 2 });
      const filteredMerges = mergetrailRes.filter((mr: any) => mr._id.toString() !== victimDetails._id.toString());
      if (!filteredMerges.length) {
        setShowUnmergeBtn(false);
      }
      
      setUnmergeDialogOpen(false);
    } catch (err: any) {
      showAlert(err.errorMessage, 'error');
    }
  };

  const showBtn = (btnName: string): boolean => {
    const btnCfg = config && config[btnName as keyof typeof config];
    if (!btnCfg || !(btnCfg as any)?.showBtn) {
      return false;
    }
    
    if ((btnCfg as any)?.permissions) {
      if (Object.keys((btnCfg as any).permissions).length && !(permissions && Object.keys(permissions).length)) {
        return false;
      }
      
      let show = true;
      Object.keys((btnCfg as any).permissions).forEach((permName: string) => {
        (btnCfg as any).permissions[permName].forEach((perm: string) => {
          if (!(permissions[permName as keyof typeof permissions] && 
                (permissions[permName as keyof typeof permissions] as any)?.[perm])) {
            show = false;
          }
        });
      });
      return show;
    }
    
    return true;
  };

  const handleShowUnlinkBtnChange = (value: number) => {
    if (!value) {
      setShowUnlinkBtn(false);
    } else {
      setShowUnlinkBtn(true);
    }
    setLinkedMembersLen(value);
  };

  const openSideNav = (component: React.ReactNode, refKey?: string) => {
    setFormRefKey(refKey || '');
    setSidenavContent(component);
    openSidenav();
  };

  const processDynamicApplets = async () => {
    try {
      const baseConfig = await getListViewConfig('account-summary');
      const cfg = JSON.parse(JSON.stringify(baseConfig));

      const showApplets = cfg.mcpApplets && cfg.mcpApplets.getMCPApplets === true;
      let createPermission = permissions && permissions.activity && permissions.activity.create;
      if (!showApplets || !createPermission) {
        return;
      }

      const currentDate = moment(new Date()).format('YYYY-MM-DDTHH:mm:ss.SSS');
      const activityparams: any = {
        type: cfg.mcpApplets.type,
        srcChannelType: cfg.mcpApplets.srcChannelType,
        srcChannelID: cfg.mcpApplets.srcChannelID,
        date: currentDate,
        memberID: memberId,
        externalTxnId: 'mcpApplets-' + getUser('_id') + '-' + currentDate
      };

      const memberInfo = getActiveMemberInfo();
      if (memberInfo && memberInfo.loyaltyID) {
        activityparams['loyaltyID'] = memberInfo.loyaltyID;
      }
      let activity = await memberActivity(activityparams, 'persist=false');
      let applets = activity && activity.data && activity.data.applets;

      if (applets && Array.isArray(applets)) {
        const CENTER_POSITIONS = [2, 5];
        const topBottomApplets = applets.filter((applet: any) => !CENTER_POSITIONS.includes(applet.position));
        const centerApplets = applets.filter((applet: any) => CENTER_POSITIONS.includes(applet.position));
        const sortedApplets = [...topBottomApplets, ...centerApplets];
        insertAppletsIntoConfig(sortedApplets, cfg);
        setConfig(cfg);
      }

    } catch (error) {
      console.error('Error processing MCP applets in AccountSummary:', error);
    }
  };

  const insertAppletsIntoConfig = (activity: any[], cfg: any) => {
    if (!cfg.data[0]) {
      cfg.data[0] = [];
    }
    if (!cfg.data[1]) {
      cfg.data[1] = [];
    }

    activity.forEach((configObj: any) => {
      insertConfigObjectAtPosition(configObj, cfg);
    });
  };

  const insertConfigObjectAtPosition = (configObj: any, cfg: any) => {
    const position = configObj.position;
    let targetArray: any[];
    let targetIndex: number;

    if (position >= 1 && position <= 3) {
      targetArray = cfg.data[0];
    } else {
      targetArray = cfg.data[1];
    }
    if (position === 1 || position === 4) {
      targetIndex = 0;
    } else if (position === 2 || position === 5) {
      targetIndex = targetArray.length === 0 ? 0 : Math.max(1, Math.floor(targetArray.length / 2));
    } else {
      targetIndex = targetArray.length;
    }
    configObj?.cells?.forEach((c: any) => {
      c.default = c.default ?? '-';
    });
    targetArray.splice(targetIndex, 0, configObj);
  };

  // Effects
  useEffect(() => {
    const initializeComponent = async () => {
      try {
        const listViewConfig = await getListViewConfig('account-summary');
        const configs = await getChildConfig('account-summary', 'configurations') || {};
        setConfigurations(configs);
        setTabName(configs.tabName || 'Account Summary');
        const segmentsConfig = await getListViewConfig('segments');
        const hideDisableMember = segmentsConfig?.hideDisableMember;
        setFetchSegments(hideDisableMember ? !hideDisableMember : true);
        
        setConfig(listViewConfig);
        setTierLevelNamesForNever(listViewConfig?.tierLevelNamesForNever || []);
        setDisablePreview(listViewConfig?.disablePreview === true);
        setShowLinkButton(listViewConfig?.showLinkButton === true);
        setShowUnlinkButton(listViewConfig?.showUnlinkButton === true);
        setShowMemberUnmergeBtn(listViewConfig?.showUnmergeButton === true);
        
        if (memberId) {
          await fetchMemberInfo();
          await processDynamicApplets();
        }
      } catch (error) {
        console.error('Error initializing component:', error);
        showAlert('Failed to initialize account summary', 'error');
      }
    };
    
    initializeComponent();
  }, [memberId]);

  useEffect(() => {
    const loadPermissions = async () => {
      const perms = await getUserPermissions();
      // Map permissions from capitalized/underscored format to camelCase format
      const mappedPermissions: any = {
        memberMerge: perms['MemberMerge'] || {},
        member: perms['Member'] || {},
        activity: perms['Activity'] || {},
        memberUnmerge: perms['MemberUnmerge'] || {},
        notes: perms['MCP_TAB_Note'] || {},
        mcpMemberStatus: perms['MCP_ACT_Member_Status'] || {},
        unlinkMember: perms['UnlinkMember'] || {},
        account: perms['Account'] || {},
        mcpLinkMember: perms['MCP_LINK_Member'] || {},
        mcpUnlinkMember: perms['MCP_UNLINK_Member'] || {},
        mcpEditMember: perms['MCP_Edit_Member'] || {},
        mcpNotes: perms['Note'] || {},
        mcpAccountClosure: perms['MCP_ACT_Account_Closure'] || {}
      };
      setPermissions(mappedPermissions);
      setPermissionsLoaded(true);
    };
    loadPermissions();
  }, [getUserPermissions]);

  // Fetch notes when permissions become available and memberData exists
  useEffect(() => {
    const fetchNotesIfAllowed = async () => {
      if (!permissionsLoaded || !memberData || !memberId) return;
      
      const hasNotesPermission = permissions.mcpNotes?.read || permissions.notes?.read;
      const hasNotes = memberData?.tableData?.notes && memberData.tableData.notes.length > 0;
      
      // Only fetch if we have permission and notes haven't been fetched yet
      if (hasNotesPermission && !hasNotes) {
        const recentNotes = await getRecentNotes();
        
        // Update memberData with notes
        if (recentNotes && recentNotes.length > 0) {
          setMemberData((prev: any) => ({
            ...prev,
            tableData: {
              ...prev?.tableData,
              notes: recentNotes
            }
          }));
          
          setTableData((prev: any) => ({
            ...prev,
            notes: recentNotes
          }));
        }
      }
    };
    
    fetchNotesIfAllowed();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [permissionsLoaded, permissions.mcpNotes?.read, permissions.notes?.read, memberId, memberData?._id]);

  useEffect(() => {
    if (permissions.memberUnmerge?.update) {
      getVictimFunc();
    }
  }, [permissions.memberUnmerge?.update]);

  if (!config || !memberData) {
    return null;
  }

  return (
    <Box>
      <Banner memberId={memberId} name="account-summary" />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2}}>
        <Typography {...({ variant: "title-large", sx: { m: 0 } } as any)} className="host-large-title">Account Summary</Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {/* Status Update Button */}
          {showBtn('statusUpdateBtn') && statusTitle && (
            <Button variant="filled" color="primary" onClick={updateMemberStatus}>
              {statusTitle}
            </Button>
          )}
          
          {/* Preview Flag Button */}
          {permissions?.member?.update && !disablePreview && canPreviewTitle && (
            <Button variant="filled" color="primary" onClick={updateCanPreview}>
              {canPreviewTitle}
            </Button>
          )}
          
          {/* Merge Accounts Button */}
          {permissions?.memberMerge?.update && (
            <Button 
              variant="filled" 
              color="primary" 
              startIcon={<ShareIcon sx={{ transform: 'scaleX(-1)' }} />}
              onClick={() => setMergeAccountsDrawerOpen(true)}
            >
              Merge Accounts
            </Button>
          )}
          
          {/* Un-Merge Accounts Button */}
          {showMemberUnmergeBtn && permissions?.memberMerge?.update && showUnmergeBtn && permissions?.memberUnmerge?.update && (
            <Button 
              variant="filled" 
              color="primary" 
              startIcon={<CallSplitIcon />}
              onClick={unMergeMemberFunc}
            >
              Un-Merge Accounts
            </Button>
          )}
          
          {/* Link Member Button */}
          {permissions?.account && 
           ((permissions.account.create && linkedMembersLen === 0) || (permissions.account.update && linkedMembersLen > 1)) && 
           permissions?.mcpLinkMember?.update && 
           showLinkButton && (
            <Button 
              variant="filled" 
              color="primary" 
              startIcon={<LinkIcon sx={{ transform: 'scaleX(-1)' }} />}
              onClick={() => openSideNav(<LinkedAccounts memberData={memberData} onShowUnlinkBtnChange={handleShowUnlinkBtnChange} />)}
            >
              Link Member
            </Button>
          )}
          
          {/* Unlink Member Button */}
          {permissions?.unlinkMember && 
           showUnlinkBtn && 
           permissions?.account && 
           permissions.unlinkMember.read && 
           ((permissions.account.update && linkedMembersLen > 2) || (permissions.account.delete && linkedMembersLen === 2)) &&
           permissions?.mcpUnlinkMember?.update && 
           showUnlinkButton && (
            <Button 
              variant="filled" 
              color="primary" 
              startIcon={<LinkOffIcon sx={{ transform: 'scaleX(-1)' }} />}
              onClick={handleUnlinkMember}
            >
              Unlink Member
            </Button>
          )}
          
          {/* Close Account Button */}
          {permissions?.mcpAccountClosure?.update && (
            <Button 
              variant="filled" 
              color="primary" 
              startIcon={<CancelIcon />}
              onClick={() => openSideNav(<DynamicForm refKey="close-account" memberId={memberId} />, 'close-account')}
            >
              Close Account
            </Button>
          )}
        </Box>
      </Box>
      
      <DynamicDashboard 
        rows={memberData}
        config={config}
        permissions={permissions}
        handlers={handlers}
      />

      {/* Unmerge Dialog */}
      <DialogBox
        open={unmergeDialogOpen}
        onClose={() => setUnmergeDialogOpen(false)}
        viewType="recordDetails"
        parentConfig="account-summary"
        rows={unmergeRecordData}
        header="Unmerge Member"
        enableOkBtn={true}
        closeBtnLabel="Cancel"
        okBtnLabel="Unmerge"
        handlers={{
          confirmAction: confirmUnmerge
        }}
      />

      {/* Unlink Dialog */}
      <DialogBox
        open={unlinkDialogOpen}
        onClose={() => setUnlinkDialogOpen(false)}
        viewType="listView"
        configName="unlink-member"
        parentConfig="account-summary"
        rows={linkedMembersData}
        header="Unlink Member"
        handlers={{
          unlinkMember: handlers.unlinkMember
        }}
      />
      
      <MergeAccounts
        memberData={memberData}
        onUnMergeButton={getVictimFunc}
        open={mergeAccountsDrawerOpen}
        onClose={() => setMergeAccountsDrawerOpen(false)}
      />
    </Box>
  );
};

export default AccountSummary;