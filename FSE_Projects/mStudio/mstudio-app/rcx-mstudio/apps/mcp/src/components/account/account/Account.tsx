import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useParams, useNavigate, useLocation, Outlet, NavLink } from 'react-router-dom';
import {
  Box,
  Typography,
  Divider,
  Button,
  Chip,
  Breadcrumbs
} from '@lm-org/rds';
import {
  Menu as MenuIcon,
  ChevronRight as ChevronRightIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import { Home, Award, User } from 'lucide-react';
import moment from 'moment';
import { useAuth, useAlert, useMember, useMemberAccount, useUiConfig, useUtils } from '@/hooks';

const Account: React.FC = () => {
  // const { id: memberId } = useParams<{ id: string }>();
  // const memberId = '6912d7eb64d2c7c5a7c9226b';
  const navigate = useNavigate();
  const location = useLocation();
  const [memberHasDisabledSegment, setMemberHasDisabledSegment] = useState<boolean>(false);
  const [permissions, setPermissions] = useState<any>({});
  const [memberInfo, setMemberInfo] = useState<any>({});
  const [labels, setLabels] = useState<any>({});
  const [breadCrumbCfg, setBreadCrumbCfg] = useState<any[]>([]);
  const [breadCrumbExtCfg, setBreadCrumbExtCfg] = useState<any[]>([]);
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const [displayConfig, setDisplayConfig] = useState<string[]>([]);
  const [tags, setTags] = useState<any>({});
  const [viewabletags, setViewabletags] = useState<any[]>([]);
  const [currentTag, setCurrentTag] = useState<any>(null);
  const [cfg, setCfg] = useState<any>(null);
  const [showTags, setShowTags] = useState<boolean>(false);
  const [showMemberSearch, setShowMemberSearch] = useState<boolean>(true);
  const [memberLoyaltyID, setMemberLoyaltyID] = useState<string>('');
  const accountWrapperRef = useRef<HTMLDivElement>(null);

  const {
    getUserPermissions,
    fetchMemberInfo,
    getActiveMemberInfo,
    getActiveMemberLoyaltyID,
    hasDisabledSegment,
    pathPermissionMap,
    setHasDisabledSegmentValue,
    getMemberPrograms,
    generateProgramDetails,
    activeMemberLoyaltyId
  } = useMemberAccount();
  const { getServerInfo, getUser, setUserData } = useAuth();
  const { init, getConfig, getConfigKeys } = useUiConfig();
  const { errorAlert } = useAlert();
  const { memberActivity } = useMember();
  const { checkDiscreet } = useUtils();

  // Extract memberId from pathname instead of useParams
  const memberId = useMemo(() => {
    if (!location.pathname.startsWith('/mcp/account') || location.pathname.split('/').length < 3) return null;
    return location.pathname.split('/')[3] || null;
  }, [location.pathname]);

  useEffect(() => {
    const initialize = async () => {
      await init();
      await setUserData();
      const accountConfig = await getConfig('account');
      setCfg(accountConfig);
      const configKeys = getConfigKeys();
      setDisplayConfig(configKeys);
      setBreadCrumbCfg(accountConfig && accountConfig['bread-crumb'] || []);
      setBreadCrumbExtCfg(accountConfig && accountConfig['bread-crumb-ext'] || []);
      setLabels(accountConfig && accountConfig.labels || {});
      setMemberLoyaltyID('');
      setShowTags(false);
      setTags({});
      setViewabletags([]);
      setHasDisabledSegmentValue(false);

      const sinfo = getServerInfo();
      setMemberHasDisabledSegment(hasDisabledSegment);

      if (sinfo && sinfo.SPECIAL_FLAGS) {
        if (sinfo.SPECIAL_FLAGS.indexOf('discreetCheck') !== -1) {
          await isDiscreetPlayer();
        }
      }

      setShowMemberSearch(sessionStorage.getItem('embedded') !== 'true');
      setIsExpanded(sessionStorage.getItem('embedded') !== 'true');

      const perms = await getUserPermissions();
      setPermissions(perms);

      // Generate program details which will fetch member info and set loyalty ID
      if (memberId) {
        await generateProgramDetails(memberId);
        await fetchMemberinfo();
        
        // Get loyalty ID after generateProgramDetails has set it
        const loyaltyID = getActiveMemberLoyaltyID();
        
        if (loyaltyID) {
          setMemberLoyaltyID(loyaltyID);
          const shouldShowTags = accountConfig && accountConfig.memberTag && accountConfig.memberTag.getMCPTags === true;
          setShowTags(shouldShowTags);
          if (shouldShowTags) {
            await tagData(loyaltyID);
          }

          const activeMember = getActiveMemberInfo();
          if (activeMember) {
            let title = "";
            title += activeMember.firstName ? `${activeMember.firstName} ` : '';
            title += activeMember.lastName ? `${activeMember.lastName} ` : '';
            title += loyaltyID ? ` (${loyaltyID})` : '';
            document.title = title;
          }
        }
      }
    };

    if (memberId) {
      initialize();
    }
  }, [memberId]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (accountWrapperRef.current && !accountWrapperRef.current.contains(event.target as Node)) {
        setToolTip(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, []);

  // Watch for loyalty ID to become available and update showTags
  useEffect(() => {
    const updateTags = async () => {
      // Update memberLoyaltyID whenever activeMemberLoyaltyId changes and is different
      if (activeMemberLoyaltyId && activeMemberLoyaltyId !== memberLoyaltyID) {
        setMemberLoyaltyID(activeMemberLoyaltyId);
        
        if (cfg) {
          const shouldShowTags = cfg.memberTag && cfg.memberTag.getMCPTags === true;
          if (shouldShowTags) {
            setShowTags(true);
            // Use activeMemberLoyaltyId directly since state update is async
            await tagData(activeMemberLoyaltyId);
          } else {
            setShowTags(false);
          }
        }
      }
    };
    updateTags();
  }, [activeMemberLoyaltyId, cfg, memberLoyaltyID, memberId]);

  useEffect(() => {
    const currentPath = location.pathname.split('/').pop() || '';
    const componentName = getCurrentComponentName(currentPath);
    if (tags && tags.tags) {
      getTag(componentName);
    }
  }, [location.pathname, tags]);

  const fetchMemberinfo = async () => {
    if (memberId) {
      const info = await fetchMemberInfo(memberId);
      setMemberInfo(info);
    }
  };

  const tagData = async (loyaltyIdOverride?: string) => {
    const currentDate = moment(new Date()).format('YYYY-MM-DDTHH:mm:ss.SSS');
    const loyaltyIDToUse = loyaltyIdOverride || memberLoyaltyID || activeMemberLoyaltyId;
    const activityparams: any = {
      type: cfg.memberTag.type,
      srcChannelType: cfg.memberTag.srcChannelType,
      srcChannelID: cfg.memberTag.srcChannelID,
      date: currentDate,
      memberID: memberId,
      externalTxnId: 'mcpTags-' + getUser('_id') + '-' + currentDate
    };
    if (loyaltyIDToUse) {
      activityparams['loyaltyID'] = loyaltyIDToUse;
    }
    try {
      let activity = await memberActivity(activityparams, 'persist=false');
      if (activity && activity.data && activity.data.tagInfo) {
        setTags(activity.data.tagInfo);
        const currentPath = location.pathname.split('/').pop() || '';
        const componentName = getCurrentComponentName(currentPath);
        getTag(componentName);
      } else {
        setTags({});
      }
    } catch (error) {
      setTags({});
    }
  };

  const getTag = (component: string) => {
    let tagList = tags && tags.tags;
    if (tags && tags.views) {
      let views: string[] = [];
      if (tags.views[component]) {
        views = [...views, ...tags.views[component]];
      }
      if (tags.views['All']) {
        views = [...views, ...tags.views['All']];
      }
      const filteredTags = tagList.filter((tag: any) => views.includes(tag.id));
      setViewabletags(filteredTags);
    } else {
      setViewabletags([]);
    }
  };

  const getCurrentComponentName = (component: string): string => {
    const parts = component.split('/');
    if (parts.length > 0) {
      let res = parts[0].split('-');
      res = res.map((data: string) => {
        return data[0].toUpperCase() + data.slice(1, data.length);
      });
      return res.join(' ');
    }
    return '';
  };

  const hasPermissions = (): boolean => {
    return permissions && Object.keys(permissions).length > 0;
  };

  // const getBreadCrumbValue = (): string => {
  //   const activeMember = getActiveMemberInfo() || memberInfo;
  //   let head = breadCrumbCfg.map((key: string) => {
  //     if (key === 'loyaltyID') {
  //       return memberLoyaltyID || '';
  //     }
  //     return (activeMember[key] || '');
  //   }).join(' ');
  //   let sub = breadCrumbExtCfg.map((key: string) => {
  //     if (key === 'loyaltyID') {
  //       return memberLoyaltyID || '';
  //     }
  //     return (activeMember[key] && activeMember[key].trim() || '');
  //   }).join('-');
  //   return head + (sub ? ` (${sub})` : '');
  // };

  const isDiscreetPlayer = async () => {
    try {
      let canView = await checkDiscreet({ memberId });
      if (!canView.viewable) {
        errorAlert('You do not have permission to view this member.');
        navigate('/mcp/dashboard');
      }
    } catch (e: any) {
      return errorAlert(e.message || 'Error in Discreet Check');
    }
  };

  const checkIsExpanded = (expanded: boolean) => {
    if (sessionStorage.getItem('embedded') !== 'true') {
      setIsExpanded(!expanded);
    } else {
      setIsExpanded(false);
    }
  };

  const setToolTip = (id: any) => {
    if (id !== false) {
      setCurrentTag(id);
    }
    const updatedTags = viewabletags.map((tag: any) => {
      if (tag.id === id) {
        if (tag.showtooltip) {
          tag.showtooltip = false;
        } else {
          if (tag.panel && (tag.panel.header || (tag.panel.bullets && tag.panel.bullets.length > 0) || tag.panel.footer)) {
            tag.showtooltip = true;
          } else {
            tag.showtooltip = false;
          }
        }
      }
      if (id === false) {
        if (currentTag !== tag.id && tag.showtooltip) {
          tag.showtooltip = false;
        }
      }
      return tag;
    });
    setViewabletags(updatedTags);
    if (id === false) {
      setCurrentTag(null);
    }
  };

  const hasMainUIPermission = hasPermissions() && permissions[pathPermissionMap['main-ui']] &&
    permissions[pathPermissionMap['main-ui']].read;

  const getActiveProgramName = (): string => {
    // Only show program name in breadcrumb if configured to do so
    if (!shouldShowProgramInBreadcrumb()) {
      return '';
    }

    const memberPrograms = getMemberPrograms();
    if (memberPrograms && memberPrograms.length) {
      const activeProgram = memberPrograms.find(program => program.active);
      if (activeProgram && activeProgram.programName) {
        // Get truncation length config, or show full name
        const configTruncateLength = cfg?.programNameTruncateLength;

        // Show full program name by default, or truncated if length is specified
        if (configTruncateLength) {
          // Check if configTruncateLength is an array [start, end] or a single number
          if (Array.isArray(configTruncateLength)) {
            const [start, end] = configTruncateLength;
            return activeProgram.programName.slice(start, end);
          } else {
            // Backward compatibility for single number format
            return activeProgram.programName.slice(configTruncateLength);
          }
        }
        return activeProgram.programName;
      }
    }
    return '';
  };

  const shouldShowProgramInBreadcrumb = (): boolean => {
    // Check configuration setting for showing program in breadcrumb
    return cfg && cfg.showProgramInBreadcrumb === true;
  };

  const getBreadCrumbValue = (): string => {
    const activeMember = getActiveMemberInfo() || memberInfo;
    let head = breadCrumbCfg.map((key: string) => {
      if (key === 'loyaltyID') {
        return memberLoyaltyID || '';
      }
      return (activeMember[key] || '');
    }).join(' ');
    let sub = breadCrumbExtCfg.map((key: string) => {
      if (key === 'loyaltyID') {
        return memberLoyaltyID || '';
      }
      return (activeMember[key] && activeMember[key].trim() || '');
    }).join('-');
    return head + (sub ? ` (${sub})` : '');
  };

  // Build breadcrumb items - MUST be before early return to follow Rules of Hooks
  const breadcrumbItems = useMemo(() => {
    const items: any[] = [];

    if (showMemberSearch) {
      items.push({
        label: 'Member Search',
        href: '/mcp/dashboard',
        onClick: (e: React.MouseEvent) => {
          e.preventDefault();
          navigate('/mcp/dashboard');
        },
        className: '!text-[--md-sys-color-primary]',
      });
    }

    const programName = getActiveProgramName();
    if (programName) {
      items.push({
        label: programName,
      });
    }

    const memberBreadcrumb = getBreadCrumbValue();
    if (memberBreadcrumb) {
      items.push({
        label: memberBreadcrumb,
      });
    }
    return items;
  }, [showMemberSearch, memberLoyaltyID, memberInfo, breadCrumbCfg, breadCrumbExtCfg, cfg, navigate, getActiveMemberInfo, getMemberPrograms]);

  // Early return AFTER all hooks
  if (!hasMainUIPermission) {
    return null;
  }

  return (
    <>
      <Box className="border-b !border-gray-200 bg-[--md-sys-color-surface-container-lowest]" sx={{ display: 'flex', flexDirection: 'column', paddingY: 1 }} ref={accountWrapperRef}>
        <Box sx={{ display: 'flex', flexDirection: 'column', p: 0 }}>
          {/* Breadcrumb */}
          {showMemberSearch && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 1.25 }}>
              {/* <Button
              size="icon"
              iconVariant="filled"
              aria-label="Toggle menu"
              onClick={() => checkIsExpanded(isExpanded)}
              sx={{ transform: isExpanded ? 'rotate(0deg)' : 'rotate(180deg)', transition: 'transform 0.3s' }}
            >
              <MenuIcon className="w-5 h-5" />
            </Button> */}
              <div className="px-2">
                <Breadcrumbs items={breadcrumbItems} homeIcon={false} className='account-breadcrumb'/> </div>
              {showTags && <Divider {...({ orientation: "vertical", sx: { height: '100%', mx: 1.25, flex: 1 } } as any)} />}
              {showTags && viewabletags.map((tag: any) => (
                <Box key={tag.id} sx={{ position: 'relative', mr: 1 }}>
                  <Chip
                    {...({
                      label: tag.title,
                      onClick: () => setToolTip(tag.id),
                      size: "small",
                      sx: {
                        color: tag.color || tag.bordercolor || '#10335F',
                        backgroundColor: tag.bgcolor || 'white',
                        borderColor: tag.bordercolor || tag.color || '#10335F',
                        cursor: 'pointer'
                      }
                    } as any)}
                  />
                  {tag.showtooltip && tag.panel && (
                    <Box
                      sx={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        mt: 1,
                        p: 1,
                        bgcolor: 'white',
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: 1,
                        boxShadow: 2,
                        zIndex: 1000,
                        minWidth: 200
                      }}
                    >
                      {tag.panel.header && <Typography {...({ variant: "body-medium", sx: { mb: 1 } } as any)}>{tag.panel.header}</Typography>}
                      {tag.panel.bullets && tag.panel.bullets.length > 0 && (
                        <Box component="ul" sx={{ m: 0, pl: 2 }}>
                          {tag.panel.bullets.map((bullet: string, idx: number) => (
                            <li key={idx}><Typography {...({ variant: "body-medium" } as any)}>{bullet}</Typography></li>
                          ))}
                        </Box>
                      )}
                      {tag.panel.footer && <Typography {...({ variant: "body-medium", sx: { mt: 1 } } as any)}>{tag.panel.footer}</Typography>}
                    </Box>
                  )}
                </Box>
              ))}
              {showTags && (
                <Button
                  size="icon"
                  iconVariant="standard"
                  aria-label="Refresh tags"
                  onClick={() => tagData()}
                >
                  <RefreshIcon className="w-5 h-5" />
                </Button>
              )}
            </Box>
          )}

          {!showMemberSearch && (
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1.25 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <div className="px-2">
                  <Breadcrumbs items={breadcrumbItems} homeIcon={false} /> </div>
                {showTags && <Divider {...({ orientation: "vertical", sx: { height: '100%', mx: 1.25, flex: 1 } } as any)} />}
                {showTags && viewabletags.map((tag: any) => (
                  <Box key={tag.id} sx={{ position: 'relative', mr: 1 }}>
                    <Chip
                      {...({
                        label: tag.title,
                        onClick: () => setToolTip(tag.id),
                        size: "small",
                        sx: {
                          color: tag.color || tag.bordercolor || '#10335F',
                          backgroundColor: tag.bgcolor || 'white',
                          borderColor: tag.bordercolor || tag.color || '#10335F',
                          cursor: 'pointer'
                        }
                      } as any)}
                    />
                    {tag.showtooltip && tag.panel && (
                      <Box
                        sx={{
                          position: 'absolute',
                          top: '100%',
                          left: 0,
                          mt: 1,
                          p: 1,
                          bgcolor: 'white',
                          border: '1px solid',
                          borderColor: 'divider',
                          borderRadius: 1,
                          boxShadow: 2,
                          zIndex: 1000,
                          minWidth: 200
                        }}
                      >
                        {tag.panel.header && <Typography {...({ variant: "body-medium", sx: { mb: 1 } } as any)}>{tag.panel.header}</Typography>}
                        {tag.panel.bullets && tag.panel.bullets.length > 0 && (
                          <Box component="ul" sx={{ m: 0, pl: 2 }}>
                            {tag.panel.bullets.map((bullet: string, idx: number) => (
                              <li key={idx}><Typography {...({ variant: "body-medium" } as any)}>{bullet}</Typography></li>
                            ))}
                          </Box>
                        )}
                        {tag.panel.footer && <Typography {...({ variant: "body-medium", sx: { mt: 1 } } as any)}>{tag.panel.footer}</Typography>}
                      </Box>
                    )}
                  </Box>
                ))}
                {showTags && (
                  <Button
                    size="icon"
                    iconVariant="standard"
                    aria-label="Refresh tags"
                    onClick={() => tagData()}
                  >
                    <RefreshIcon className="w-5 h-5" />
                  </Button>
                )}
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 150, display: 'flex', justifyContent: 'center' }}>
                  <img src="/assets/images/reactor_cx_logo.png" alt="ReactorCX Member Portal" style={{ maxWidth: '100%', height: 'auto' }} />
                </Box>
                <Divider {...({ orientation: "vertical", sx: { flex: 1 } } as any)} />
              </Box>
            </Box>
          )}



          {/* <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          <Box
            sx={{
              width: isExpanded ? 240 : 60,
              flexShrink: 0,
              borderRight: '1px solid',
              borderColor: 'divider',
              overflow: 'auto',
              transition: 'width 0.3s ease'
            }}
          >
            <List
              items={getListItems()}
              sx={{ p: 0 }}
              variant="with-icons"
            />
          </Box>
          
          
          <Box sx={{ flex: 1, overflow: 'auto', pl: 2.5, pr: 2.5 }}>
            <Outlet />
          </Box>
        </Box> */}

        </Box>
      </Box>
      {/* <Divider /> */}
    </>
  );
};

export default Account;

