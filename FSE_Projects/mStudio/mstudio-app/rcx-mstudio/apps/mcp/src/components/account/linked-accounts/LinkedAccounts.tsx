import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  Card,
  CardContent,
  Divider,
  ProgressIndicator
} from '@lm-org/rds';
import { 
  Link as LinkIcon, 
  Search as SearchIcon, 
  Close as CloseIcon,
  ArrowForward as ArrowForwardIcon
} from '@mui/icons-material';
import { useSidenav } from '../../../contexts/SidenavContext';
import { useAuth, useAlert, useMember, useUiConfig } from '@/hooks';

interface LinkedAccountsProps {
  memberData?: any;
  onShowUnlinkBtnChange?: (count: number) => void;
}

const LinkedAccounts: React.FC<LinkedAccountsProps> = ({ memberData, onShowUnlinkBtnChange }) => {
  const [otherMember, setOtherMember] = useState<any>({
    firstName: "-",
    gender: "-",
    lastName: "-",
    country: "-",
    cellPhone: "-",
    loyaltyID: "-"
  });
  const [activeMember, setActiveMember] = useState<any>({});
  const [memberLoyaltyID, setMemberLoyaltyID] = useState<string>('');
  const [isMemberAvailable, setIsMemberAvailable] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const { populateMember, populateAccount, linkMember } = useMember();
  const { closeSidenav } = useSidenav();
  const { successAlert, errorAlert, infoAlert } = useAlert();
  const { getUser } = useAuth();
  const { getMemberMergeConfig } = useUiConfig();

  useEffect(() => {
    setActiveMember(memberData || {});
    setDefaultMemberData();
    setMemberLoyaltyID('');
  }, [memberData]);

  const setDefaultMemberData = () => {
    setOtherMember({
      firstName: "-",
      gender: "-",
      lastName: "-",
      country: "-",
      cellPhone: "-",
      loyaltyID: "-"
    });
    setIsMemberAvailable(false);
    setMemberLoyaltyID('');
  };

  const closeSideNav = () => {
    closeSidenav();
  };

  const fetchMember = async () => {
    if (!memberLoyaltyID.length) {
      return;
    }
    setLoading(true);
    let params = {
      query: JSON.stringify({loyaltyId: memberLoyaltyID})
    };
    try {
      const member = await populateMember(params, 'loyaltyId');
      if(member && member.length) {
        setOtherMember({...member[0], loyaltyID: memberLoyaltyID});
        setIsMemberAvailable(true);
      } else {
        infoAlert(`No Member found with that loyaltyId ${memberLoyaltyID}`, 'Dismiss');
      }
    } catch (err: any) {
      console.error(err);
      const errorMsg = err.errorMessage || 'Unable to fetch Member';
      setErrorMessage(errorMsg);
      errorAlert(errorMsg, 'Dismiss');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      fetchMember();
    }
  };

  const linkMemberHandler = async () => {
    if (otherMember._id.toString() === activeMember._id.toString()) {
      errorAlert('Can not link the member with same id');
      return;
    }
    setLoading(true);
    try {
      let accountParams = {
        query: JSON.stringify({'members.member': activeMember._id})
      };
      const accounts = await populateAccount(accountParams);
      
      if (accounts && accounts.length) {
        let memberFound = accounts[0].members.find((m: any) => m.member.toString() === otherMember._id.toString());
        if (memberFound) {
          infoAlert('This member is already linked', 'Dismiss');
          return; 
        } 
      }
      
      let memberAcc = accounts[0];
      let payload = {
        members: [
          ...((memberAcc && memberAcc.members) || [{
            member: activeMember._id,
            program: activeMember.program._id
          }]),
          {
            member: otherMember._id,
            program: otherMember.program  
          }
        ],
        activeMember: activeMember._id,
        org: activeMember.org
      };
      
      await linkMember(payload, ((memberAcc && memberAcc._id) || ''));
      
      accountParams = {
        query: JSON.stringify({'members.member': activeMember._id})
      };
      const linkedAccounts = await populateAccount(accountParams);
      
      if (linkedAccounts && linkedAccounts.length) {
        if (onShowUnlinkBtnChange) {
          onShowUnlinkBtnChange(linkedAccounts[0].members.length);
        }
      }
      
      closeSideNav();
      successAlert('Member linked successfully');
    } catch (err: any) {
      closeSideNav();
      console.error(err);
      const errorMsg = err.errorMessage || 'Member link failed';
      setErrorMessage(errorMsg);
      errorAlert(errorMsg, 'Dismiss');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        p: 2, 
        backgroundColor: 'primary.main', 
        color: 'white' 
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <LinkIcon sx={{ transform: 'scaleX(-1)' }} />
          <Typography variant="title-large" as="h6" className="m-0 !text-[--md-sys-color-on-secondary] host-large-title">
            Link Member
          </Typography>
        </Box>
        <Button
          size="icon"
          iconVariant="filled"
          aria-label="Close"
          onClick={closeSideNav}
          sx={{ color: 'white' }}
        >
          <CloseIcon className="w-5 h-5" />
        </Button>
      </Box>
      <Divider />
      
      <Box sx={{ p: 2.5, display: 'flex', gap: 2, alignItems: 'flex-start' }}>
        <TextField
          label=""
          id="txtEnterLoyaltyId"
          fullWidth
          placeholder="Enter Loyalty ID"
          value={memberLoyaltyID}
          onChange={(e) => setMemberLoyaltyID(e.target.value)}
          onKeyPress={handleKeyPress}
          disabled={loading}
        />
        <Button
          variant="filled"
          color="primary"
          onClick={fetchMember}
          disabled={!memberLoyaltyID.length || loading}
          startIcon={loading ? (
            <ProgressIndicator
              type="circular"
              size="sm"
              showLabel={false}
              color="primary"
            />
          ) : <SearchIcon />}
        >
          Search
        </Button>
      </Box>

      <Box sx={{ bgcolor: 'grey.100', flex: 1, p: 2.5 }}>
        <Box sx={{ p: 2.5 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box sx={{ flex: '0 0 42%' }}>
              <Card variant="outlined">
                <CardContent sx={{ p: 0 }}>
                  <Box sx={{ bgcolor: 'grey.200', p: 2 }}>
                    <Typography variant='label-large'  as="h6" className="mb-1 color-[primary.main]">
                      Loyalty ID
                    </Typography>
                    <Typography variant='label-medium'  as="h6" className="break-words">
                      {otherMember.loyaltyID || '-'}
                    </Typography>
                  </Box>
                  <Divider />
                  <Box sx={{ p: 2, mt: 1 }}>
                    <Box sx={{ display: 'flex', gap: 2, mb: '17px' }}>
                      <Box sx={{ flex: '0 0 50%' }}>
                        <Typography variant='label-large' as="h6">First Name</Typography>
                        <Typography variant='label-medium' as="h6" className="break-words">
                          {otherMember.firstName || '-'}
                        </Typography>
                      </Box>
                      <Box sx={{ flex: '0 0 50%' }}>
                        <Typography variant='label-large' as="h6">Last Name</Typography>
                        <Typography variant='label-medium' as="h6" className="break-words">
                          {otherMember.lastName || '-'}
                        </Typography>
                      </Box>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 2, mb: '17px' }}>
                      <Box sx={{ flex: '0 0 50%' }}>
                        <Typography variant='label-large' as="h6">Gender</Typography>
                        <Typography variant='label-medium' as="h6">
                          {otherMember.gender || '-'}
                        </Typography>
                      </Box>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant='label-large' as="h6">Phone Number</Typography>
                        <Typography variant='label-medium' as="h6">
                          {otherMember.cellPhone || '-'}
                        </Typography>
                      </Box>
                    </Box>
                    <Box>
                      <Typography variant='label-large' as="h6">Member Country</Typography>
                      <Typography variant='label-medium' as="h6" className="break-words">
                        {otherMember.country || '-'}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Box>
            
            <ArrowForwardIcon sx={{ fontSize: 36, mx: 2 }} />
            
            <Box sx={{ flex: '0 0 42%' }}>
              <Card variant="outlined">
                <CardContent sx={{ p: 0 }}>
                  <Box sx={{ bgcolor: 'grey.200', p: 1.25 }}>
                    <Typography variant="label-large" as="h6" className="text-[primary.main] mb-1">
                      Loyalty ID
                    </Typography>
                    <Typography variant='label-medium' as="h6" className="break-words">
                      {activeMember.loyaltyID || activeMember.altID || '-'}
                    </Typography>
                  </Box>
                  <Divider />
                  <Box sx={{ p: 2, mt: 1 }}>
                    <Box sx={{ display: 'flex', gap: 2, mb: '17px' }}>
                      <Box sx={{ flex: '0 0 50%' }}>
                        <Typography variant='label-large' as="h6">First Name</Typography>
                        <Typography variant='label-medium' as="h6" className="break-words">
                          {activeMember.firstName || '-'}
                        </Typography>
                      </Box>
                      <Box sx={{ flex: '0 0 50%' }}>
                        <Typography variant='label-large' as="h6">Last Name</Typography>
                        <Typography variant='label-medium' as="h6" className="break-words">
                          {activeMember.lastName || '-'}
                        </Typography>
                      </Box>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 2, mb: '17px' }}>
                      <Box sx={{ flex: '0 0 50%' }}>
                        <Typography variant='label-large' as="h6">Gender</Typography>
                        <Typography variant='label-medium' as="h6">
                          {activeMember.gender || '-'}
                        </Typography>
                      </Box>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant='label-large' as="h6">Phone Number</Typography>
                        <Typography variant='label-medium' as="h6">
                          {activeMember.cellPhone || '-'}
                        </Typography>
                      </Box>
                    </Box>
                    <Box>
                      <Typography variant='label-large' as="h6">Member Country</Typography>
                      <Typography variant='label-medium' as="h6" className="break-words">
                        {activeMember.country || '-'}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Box>
          </Box>
        </Box>
        
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <Button
            variant="filled"
            color="primary"
            onClick={linkMemberHandler}
            disabled={!isMemberAvailable || loading}
            startIcon={<LinkIcon sx={{ transform: 'scaleX(-1)' }} />}
          >
            Link Member
          </Button>
          <Button variant="text" color="primary" onClick={setDefaultMemberData}>
            Clear Search
          </Button>
        </Box>
      </Box>
    </>
  );
};

export default LinkedAccounts;

