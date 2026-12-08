import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  Box,
  Typography,
  Button,
  TextField,
  Card,
  CardContent,
  Divider,
  Dialog,
  Alert,
  ProgressIndicator,
  Drawer
} from '@lm-org/rds';
import { 
  Share as ShareIcon, 
  Search as SearchIcon, 
  ArrowForward as ArrowForwardIcon,
  Warning as WarningIcon
} from '@mui/icons-material';
import { useAuth, useAlert, useMember, useUiConfig } from '@/hooks';

interface MergeAccountsProps {
  memberData?: any;
  onUnMergeButton?: () => void;
  open?: boolean;
  onClose?: () => void;
}

interface MergeAccountConfirmDialogProps {
  open: boolean;
  onClose: (result: boolean) => void;
}

const MergeAccountConfirmDialog: React.FC<MergeAccountConfirmDialogProps> = ({ open, onClose }) => {
  const dialogContent = (
    <Dialog 
      open={open} 
      onClose={() => onClose(false)} 
      maxWidth="xl"
      width="xl"
      title="Confirmation Required"
      className="mcp-confirm-dialog"
    >
      <Box sx={{ p: 0.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25 }}>
          <WarningIcon sx={{ fontSize: 48, color: 'warning.main' }} />
          <Typography variant="body-large" className="host-text-font-medium">
            Merge can not be undone. After the merge is performed, the From Account will be removed, and its details
            will be merged into the To account.
          </Typography>
        </Box>
      </Box>
      <Box sx={{ p: 2.5, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
        <Button variant="filled" color="primary" onClick={() => onClose(true)}>
          Confirm
        </Button>
        <Button variant="outlined" onClick={() => onClose(false)}>Cancel</Button>
      </Box>
    </Dialog>
  );

  // Render dialog in a portal to body to ensure it's above everything, including the drawer
  return typeof document !== 'undefined'
    ? createPortal(dialogContent, document.body)
    : dialogContent;
};

const MergeAccounts: React.FC<MergeAccountsProps> = ({ memberData, onUnMergeButton, open = false, onClose }) => {
  const [victim, setVictim] = useState<any>({
    firstName: "-",
    gender: "-",
    lastName: "-",
    country: "-",
    cellPhone: "-",
    loyaltyId: "-"
  });
  const [survivour, setSurvivour] = useState<any>({});
  const [victimLoyaltyID, setVictimLoyaltyID] = useState<string>('');
  const [isMerged, setIsMerged] = useState<boolean>(false);
  const [isVictimAvailable, setIsVictimAvailable] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [mergeConfig, setMergeConfig] = useState<any>(null);
  const [mergeNote, setMergeNote] = useState<string>('');
  const [noteField, setNoteField] = useState<boolean>(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState<boolean>(false);

  const { populateMember, mergeMember, addNote } = useMember();
  const { successAlert, errorAlert, infoAlert, warnAlert } = useAlert();
  const { getUser } = useAuth();
  const { getMemberMergeConfig } = useUiConfig();

  useEffect(() => {
    setIsMerged(false);
    setSurvivour(memberData || {});
    setDefaultVictimData();
    setVictimLoyaltyID('');
    setMergeNote('');
    const config = getMemberMergeConfig();
    setMergeConfig(config);
    setNoteField(config?.notes || false);
  }, [memberData]);

  const setDefaultVictimData = () => {
    setVictim({
      firstName: "-",
      gender: "-",
      lastName: "-",
      country: "-",
      cellPhone: "-",
      loyaltyId: "-"
    });
    setIsVictimAvailable(false);
  };

  const handleClose = () => {
    if (onClose) {
      onClose();
    }
  };

  const openDialog = () => {
    setConfirmDialogOpen(true);
  };

  const handleDialogClose = (result: boolean) => {
    setConfirmDialogOpen(false);
    if (result === true) {
      mergeMemberHandler();
    }
  };

  const fetchVictimMember = async () => {
    setDefaultVictimData();
    if (!victimLoyaltyID.length) {
      return;
    }
    setLoading(true);
    let params = {
      query: JSON.stringify({loyaltyId: victimLoyaltyID})
    };
    try {
      const victimMember: any = await populateMember(params, 'loyaltyId');
      if(victimMember && victimMember.length) {
        setVictim({...victimMember[0], loyaltyId: victimLoyaltyID});
        setIsVictimAvailable(true);
      } else {
        warnAlert('No Member found with that loyaltyId', 'Dismiss');
      }
    } catch (err: any) {
      const errorMsg = err.errorMessage || 'Unable to fetch victim member';
      setErrorMessage(errorMsg);
      errorAlert(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      fetchVictimMember();
    }
  };

  const mergeMemberHandler = async () => {
    if (!victim._id || !victim._id.length || !survivour._id || !survivour._id.length) {
      return;
    }
    if (victim._id.toString() === survivour._id.toString()) {
      errorAlert('Can not merge the member with same id');
      return;
    }
    
    setLoading(true);
    const mergeType = mergeConfig?.type === 'Activity' ? 'Activity' : 'Generic';
    let params: any = {
      'Activity': {
        type: "Merge Request",
        srcChannelType: "Web",
        srcChannelID: "CorporateAmericaCentral",
        loyaltyID: survivour.loyaltyID || survivour.altID,
        couponCode: victim.loyaltyId,
      },
      'Generic': {
        survivour: survivour._id,
        victim: victim._id
      }
    };
    params = params[mergeType];
    
    try {
      let response: any = await mergeMember(params, mergeType);
      if (response) {
        if(response.errors) {
          const errorMsg = response.message || response.errors[0]?.message || 'Unable to merge member';
          setErrorMessage(errorMsg);
          errorAlert(errorMsg);
        } else {
          if (response.data) {
            const status = (response.data.status || response.data.data?.status)?.toLowerCase();
            if (status === 'success') {
              if (onUnMergeButton) {
                onUnMergeButton();
              }
              successAlert('Member Merge Success');
              if (noteField && mergeNote !== '') {
                let noteParams = {
                  note: mergeNote,
                  memberId: survivour._id
                };
                try {
                  await addNote(noteParams);
                } catch (err) {
                  console.error('Error adding note:', err);
                }
              }
              handleClose();
            } else if (response.data.errors) {
              handleClose();
              const errorMsg = response.data.errors[0]?.message || 'Unable to merge member';
              setErrorMessage(errorMsg);
              errorAlert(errorMsg);
            } else if (response.data.status === 'Failed') {
              errorAlert('Member Merge Failed');
            }
          }
        }
      }
    } catch (err: any) {
      handleClose();
      const errorMsg = err.response?.data?.message || err.errorMessage || 'Unable to merge member';
      setErrorMessage(errorMsg);
      errorAlert(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Drawer
      open={open}
      onClose={handleClose}
      title="Merge Accounts"
      showCloseButton={true}
      showBackdrop={true}
      closeOnBackdropClick={false}
      className="mcp-drawer-component bg-[--md-sys-color-surface] !min-w-[40rem] !w-[45rem] !rounded-none"
    >
      {!isMerged && (
        <>
          <Box sx={{ p: 2.5, display: 'flex', gap: 2, alignItems: 'flex-start', width: '100%' }}>
            <Box sx={{ flex: 1 }}>
              <TextField
                id="victimLoyaltyID"
                label=""
                fullWidth
                placeholder="Enter Loyalty ID"
                value={victimLoyaltyID}
                onChange={(e) => setVictimLoyaltyID(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={loading}
              />
            </Box>
            <Button
              variant="filled"
              color="primary"
              onClick={fetchVictimMember}
              disabled={!victimLoyaltyID.length || loading}
              startIcon={loading ? (
                <ProgressIndicator
                  type="circular"
                  size="sm"
                  showLabel={false}
                  color="primary"
                />
              ) : <SearchIcon />}
              sx={{ flexShrink: 0 }}
            >
              Search
            </Button>
          </Box>
          <Box sx={{ bgcolor: 'grey.100', flex: 1, p: 2.5 }}>
            <Box sx={{ p: 2.5 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box sx={{ flex: '0 0 42%' }}>
                  <Card>
                    <CardContent sx={{ p: 0 }}>
                      <Box sx={{ bgcolor: 'grey.200', p: 2 }}>
                        <Typography variant="label-large" className="text-rds-primary mb-1  host-medium-title host-text-font-bold">
                          Loyalty ID
                        </Typography>
                        <Typography variant="title-small" className="break-words">
                          {victim.loyaltyId || '-'}
                        </Typography>
                      </Box>
                      <Divider />
                      <Box sx={{ p: 2, mt: 1 }}>
                        <Box sx={{ display: 'flex', gap: 2, mb: '17px' }}>
                          <Box sx={{ flex: '0 0 50%' }}>
                            <Typography variant="label-small" className="!text-[12px] host-text-font-normal">First Name</Typography>
                            <Typography variant="title-small" className="!text-[14px] break-words  host-text-font-bold">
                              {victim.firstName || '-'}
                            </Typography>
                          </Box>
                          <Box sx={{ flex: '0 0 50%' }}>
                            <Typography variant="label-small" className="!text-[12px] host-text-font-normal">Last Name</Typography>
                            <Typography variant="title-small" className="!text-[14px] break-words host-text-font-bold">
                              {victim.lastName || '-'}
                            </Typography>
                          </Box>
                        </Box>
                        <Box sx={{ display: 'flex', gap: 2, mb: '17px' }}>
                          <Box sx={{ flex: '0 0 50%' }}>
                            <Typography variant="label-small" className="!text-[12px] host-text-font-normal">Gender</Typography>
                            <Typography variant="title-small" className="!text-[14px] host-text-font-bold">
                              {victim.gender || '-'}
                            </Typography>
                          </Box>
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="label-small" className="!text-[12px] host-text-font-normal">Phone Number</Typography>
                            <Typography variant="title-small" className="!text-[14px] host-text-font-bold">
                              {victim.cellPhone || '-'}
                            </Typography>
                          </Box>
                        </Box>
                        <Box>
                          <Typography variant="label-small" className="!text-[12px] host-text-font-normal">Member Country</Typography>
                          <Typography variant="title-small" className="!text-[14px]  host-text-font-bold">
                            {victim.country || '-'}
                          </Typography>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Box>
                
                <ArrowForwardIcon sx={{ fontSize: 36, mx: 2 }} />
                
                <Box sx={{ flex: '0 0 42%' }}>
                  <Card>
                    <CardContent sx={{ p: 0 }}>
                      <Box sx={{ bgcolor: 'grey.200', p: 1.25 }}>
                        <Typography variant="label-large" className="text-rds-primary mb-1 host-medium-title host-text-font-bold">
                          Loyalty ID
                        </Typography>
                        <Typography variant="title-small" className="break-words">
                          {survivour.loyaltyID || survivour.altID || '-'}
                        </Typography>
                      </Box>
                      <Divider />
                      <Box sx={{ p: 2, mt: 1 }}>
                        <Box sx={{ display: 'flex', gap: 2, mb: '17px' }}>
                          <Box sx={{ flex: '0 0 50%' }}>
                            <Typography variant="label-small" className="!text-[12px] host-text-font-normal">First Name</Typography>
                            <Typography variant="title-small" className="!text-[14px] break-words host-text-font-bold">
                              {survivour.firstName || '-'}
                            </Typography>
                          </Box>
                          <Box sx={{ flex: '0 0 50%' }}>
                            <Typography variant="label-small" className="!text-[12px] host-text-font-normal">Last Name</Typography>
                            <Typography variant="title-small" className="!text-[14px] break-words host-text-font-bold">
                              {survivour.lastName || '-'}
                            </Typography>
                          </Box>
                        </Box>
                        <Box sx={{ display: 'flex', gap: 2, mb: '17px' }}>
                          <Box sx={{ flex: '0 0 50%' }}>
                            <Typography variant="label-small" className="!text-[12px] host-text-font-normal">Gender</Typography>
                            <Typography variant="title-small" className="!text-[14px] host-text-font-bold">
                              {survivour.gender || '-'}
                            </Typography>
                          </Box>
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="label-small" className="!text-[12px] host-text-font-normal">Phone Number</Typography>
                            <Typography variant="title-small" className="!text-[14px] host-text-font-bold">
                              {survivour.cellPhone || '-'}
                            </Typography>
                          </Box>
                        </Box>
                        <Box>
                          <Typography variant="label-small" className="!text-[12px] host-text-font-normal">Member Country</Typography>
                          <Typography variant="title-small" className="!text-[14px] host-text-font-bold">
                            {survivour.country || '-'}
                          </Typography>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Box>
              </Box>
            </Box>
            
            {noteField && (
              <Box sx={{ px: 2.5, mb: '17px' }}>
                <TextField
                  id="mergeNote"
                  fullWidth
                  multiline
                  rows={4}
                  label="Enter Note"
                  value={mergeNote}
                  onChange={(e) => setMergeNote(e.target.value)}
                  inputProps={{ maxLength: 1000 }}
                  helperText={`${mergeNote.length}/1000`}
                />
              </Box>
            )}
            
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
              <Button
                variant="filled"
                color="primary"
                onClick={openDialog}
                disabled={!isVictimAvailable || loading}
                startIcon={<ShareIcon sx={{ transform: 'scaleX(-1)' }} />}
              >
                 <span className='font-semibold'>Merge Accounts</span>
              </Button>
              <Button variant="text" color="primary" onClick={setDefaultVictimData}>
                <span className='font-semibold'>Clear Search</span>
              </Button>
            </Box>
          </Box>
        </>
      )}
      
      <MergeAccountConfirmDialog 
        open={confirmDialogOpen} 
        onClose={handleDialogClose} 
      />
    </Drawer>
  );
};

export default MergeAccounts;

