import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Button, Dialog, Drawer, useTheme } from '@lm-org/rds';
import type { ThemeMode } from '@lm-org/rds';
import { Check, ChevronDown, ChevronRight, LogOut, MapPin, Monitor, Moon, Settings, Sun, User } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '@rcx-mstudio/shared-components';
import { useAuth } from '../../../../feedx/src/services/auth/useAuth';
import { setUnauthenticated } from 'apps/feedx/src/redux/slices/authSlice';
import axios from 'axios';
import { useAuthContext } from '../../../../feedx/src/AppConfig';
import ChangePassword from '../../../../mcp/src/components/core/ChangePassword';
import { useUiConfig } from '../../../../mcp/src/hooks/useUiConfig';

const pathPermissionMap: Record<string, string> = {
  'reports': 'MCP_Reports',
  'file-uploads': 'MCP_FileUploads',
  'mcp-configurator': 'MCPUIConfig',
};

const themeOptions: { value: ThemeMode; label: string; icon: React.ReactNode }[] = [
  { value: 'light', label: 'Light', icon: <Sun className="w-4 h-4" /> },
  { value: 'dark', label: 'Dark', icon: <Moon className="w-4 h-4" /> },
  { value: 'system', label: 'System', icon: <Monitor className="w-4 h-4" /> },
];

const defaultUserData = {
  firstName: 'User',
  lastName: 'Name',
  userType: 'User',
  email: 'user@company.com'
};

export const UserAvatar: React.FC = () => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [userData, setUserData] = useState(defaultUserData);
  const [isLoading, setIsLoading] = useState(true);
  const [showReportsSubmenu, setShowReportsSubmenu] = useState(false);
  const [showThemeSubmenu, setShowThemeSubmenu] = useState(false);
  const [showDefaultSiteModal, setShowDefaultSiteModal] = useState(false);
  const [isChangePasswordDrawerOpen, setIsChangePasswordDrawerOpen] = useState(false);
  const [oktaEnabled, setOktaEnabled] = useState<boolean>(false);
  const [enableSiteSwitch, setEnableSiteSwitch] = useState<boolean>(false);
  const [userExt, setUserExt] = useState<any>(null);
  const [entities, setEntities] = useState<any[]>([]);
  const [headerDropDownFields, setHeaderDropDownFields] = useState<any[]>([]);
  const [serverInfo, setServerInfo] = useState<any>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const reportsSubmenuRef = useRef<HTMLDivElement>(null);
  const { logoutUser, getUser } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const permissions = useAppSelector(state => state.commonService?.permissions || {});
  const selectedApp = useAppSelector(state => state.app.selectedApp);
  const userDtls = useAppSelector((state) => state.authMcp?.user);
  const { config } = useAuthContext();
  const { getHeaderConfig } = useUiConfig();
  const { theme, setTheme } = useTheme();


  const checkPermissions = (path: string, type: string = 'read'): boolean => {
    const model = pathPermissionMap[path];
    if (!model) return false;
    return !!(permissions[model] && permissions[model][type]);
  };

  const getInitials = (firstName: string, lastName: string) => {
    if (!firstName && !lastName) return 'UN';
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const showSiteSwitch = (): boolean => {
    const hasUpdatePermission = permissions?.MyAccount?.update === true;
    return hasUpdatePermission && enableSiteSwitch && userExt?.siteAccess?.length > 1;
  };

  const canShowMCPConfigurator = useMemo(() => {
    if (window.self !== window.top) return false;
    if (!permissions || Object.keys(permissions).length === 0) return false;
    const model = pathPermissionMap['mcp-configurator'];
    if (!model) return false;
    return !!(permissions[model] && permissions[model]['read']);
  }, [permissions]);

  useEffect(() => {
    const initialize = async () => {
      try {
        if (userDtls && Object.keys(userDtls).length > 0) {
          const oktaStatus = sessionStorage.getItem('oktaEnabled') === 'true';
          setOktaEnabled(oktaStatus);

          const userExtData = getUser('ext');
          setUserExt(userExtData);

          // Populate header dropdown fields from MCP config (config.header.fields)
          const headerConfig = await getHeaderConfig();
          const fields = (headerConfig && headerConfig['fields']) || [];
          setHeaderDropDownFields(Array.isArray(fields) ? fields : []);

          const token = sessionStorage.getItem('token') || localStorage.getItem('token');
          const apiBaseUrl = config?.REST_URL || '';

          if (token && apiBaseUrl) {
            try {
              const serverInfoResponse = await axios.get(`${apiBaseUrl}/api/server-info`, {
                headers: { Authorization: `Bearer ${token}` },
              });
              const sinfo = serverInfoResponse.data;
              setServerInfo(sinfo);
              const siteSwitchEnabled = sinfo?.SPECIAL_FLAGS?.indexOf('siteSwitchEnable') !== -1;
              setEnableSiteSwitch(siteSwitchEnabled);
            } catch (error) {
              console.warn('Failed to fetch server info:', error);
            }

            try {
              const reportsResponse = await axios.get(`${apiBaseUrl}/api/power-bi/report-details`, {
                headers: { Authorization: `Bearer ${token}` },
              });
              setEntities(reportsResponse.data || []);
            } catch (error) {
              console.warn('Failed to fetch report items:', error);
            }
          }
        }
      } catch (error) {
        console.error('Error initializing user avatar data:', error);
      }
    };

    initialize();
  }, [getUser, config?.REST_URL, userDtls]);

  // Fetch actual user data
  useEffect(() => {
    const loadUserData = async () => {
      try {
        setIsLoading(true);

        // Try to get user data from multiple sources
        let actualUserData = { ...defaultUserData };

        // Method 1: Get from sessionStorage/localStorage
        const storedUser = sessionStorage.getItem('user') || localStorage.getItem('user');
        const storedOrg = sessionStorage.getItem('org') || localStorage.getItem('org');

        if (storedUser) {
          // Parse username (format: org/username or just username)
          const username = storedUser.includes('/') ? storedUser.split('/')[1] : storedUser;

          // Try to get more detailed user info from API
          try {
            const userProfile = await getUser('userProfile');
            if (userProfile && (userProfile.firstName || userProfile.lastName || userProfile.email)) {
              actualUserData = {
                firstName: userProfile.firstName || username.split('.')[0] || username,
                lastName: userProfile.lastName || username.split('.')[1] || '',
                userType: 'Administrator', // Default, can be enhanced based on permissions
                email: userProfile.email || `${username}@company.com`
              };
            } else {
              // Fallback to parsing username
              const nameParts = username.split('.');
              actualUserData = {
                firstName: nameParts[0] || username,
                lastName: nameParts[1] || '',
                userType: 'Administrator',
                email: `${username}@company.com`
              };
            }
          } catch (error) {
            console.log('Could not fetch user profile from API, using stored data');
            // Fallback to parsing username
            const nameParts = username.split('.');
            actualUserData = {
              firstName: nameParts[0] || username,
              lastName: nameParts[1] || '',
              userType: 'Administrator',
              email: `${username}@company.com`
            };
          }
        } else {
          let storedUser = sessionStorage.getItem('RCX_username');
          const username = storedUser?.includes('@') ? storedUser.split('@')[0] : storedUser;
          actualUserData = {
            firstName: username || defaultUserData.firstName,
            lastName: '',
            userType: defaultUserData.userType,
            email: storedUser || defaultUserData.email
          };
        }

        // Method 2: Try to decode JWT token for additional info
        const token = sessionStorage.getItem('token') || localStorage.getItem('token');
        if (token) {
          try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            if (payload.email) {
              actualUserData.email = payload.email;
            }
            if (payload.name) {
              const nameParts = payload.name.split(' ');
              actualUserData.firstName = nameParts[0] || actualUserData.firstName;
              actualUserData.lastName = nameParts.slice(1).join(' ') || actualUserData.lastName;
            }
          } catch (error) {
            console.log('Could not decode JWT token');
          }
        }

        setUserData(actualUserData);

      } catch (error) {
        console.error('Error loading user data:', error);
        // Keep default data on error
      } finally {
        setIsLoading(false);
      }
    };

    loadUserData();
  }, [getUser]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
        setShowReportsSubmenu(false);
        setShowThemeSubmenu(false);
      }
      if (reportsSubmenuRef.current && !reportsSubmenuRef.current.contains(event.target as Node) &&
        dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowReportsSubmenu(false);
      }
    };

    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsDropdownOpen(false);
        setShowReportsSubmenu(false);
        setShowThemeSubmenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscapeKey);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscapeKey);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await logoutUser();
      dispatch(setUnauthenticated());
      setIsDropdownOpen(false);
    } catch (error) {
      console.error('Error during logout:', error);
      // Fallback: redirect to login as a last resort
      window.location.href = '/login';
    }
  };

  const handleProfileSettings = () => {
    // Profile settings functionality - currently disabled
    console.log('Profile settings clicked');
  };

  const handleMCPConfigurator = () => {
    window.location.href = '/mcp/configurator';
    setIsDropdownOpen(false);
  };

  const handleDefaultSite = () => {
    setShowDefaultSiteModal(true);
    setIsDropdownOpen(false);
  };

  const handleChangePassword = () => {
    setIsChangePasswordDrawerOpen(true);
    setIsDropdownOpen(false);
  };

  const handleCloseChangePasswordDrawer = () => {
    setIsChangePasswordDrawerOpen(false);
  };

  const handleReports = () => {
    setShowReportsSubmenu(!showReportsSubmenu);
  };

  const handleReportEntity = (entity: any) => {
    navigate(`./reports?entityId=${entity.entityId}&entityType=${entity.entityType}&workspaceId=${entity.workspaceId}`);
    setIsDropdownOpen(false);
    setShowReportsSubmenu(false);
  };

  const handleDynamicField = (fieldName: string) => {
    if (fieldName === 'File Uploads') {
      navigate('/mcp/file-uploads');
    }
    setIsDropdownOpen(false);
  };

  const handleMyProfile = () => {
    navigate('/feedx/user-profile');
    setIsDropdownOpen(false);
  };


  // Show loading state while fetching user data
  if (isLoading) {
    return (
      <div className="flex items-center gap-3 px-3 py-2 rounded-lg">
        <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse"></div>
        <div className="flex flex-col items-start">
          <div className="w-20 h-4 bg-gray-200 rounded animate-pulse mb-1"></div>
          <div className="w-16 h-3 bg-gray-200 rounded animate-pulse"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative" ref={dropdownRef}>
      {/* User Avatar Button */}
      <button
        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50 "
        aria-expanded={isDropdownOpen}
        aria-haspopup="true"
        aria-label="User menu"
      >
        {/* Avatar Circle with Initials */}
        <div className="w-8 h-8 bg-[var(--md-sys-color-primary)] rounded-full flex items-center justify-center text-white text-sm font-semibold shadow-sm">
          {getInitials(userData.firstName, userData.lastName)}
        </div>

        {/* User Info */}
        <div className="flex flex-col items-start">
          <span className="text-sm font-medium text-gray-900">
            {userData.firstName} {userData.lastName}
          </span>
          <span className="text-xs text-gray-500">
            {userData.userType}
          </span>
        </div>

        {/* Dropdown Arrow */}
        <ChevronDown
          className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''
            }`}
        />
      </button>

      {/* Dropdown Menu */}
      {isDropdownOpen && (
        <div
          className="absolute right-0 mt-2 w-64 bg-white border border-gray-200 rounded-lg shadow-xl z-50 animate-in slide-in-from-top-2 duration-200"
          role="menu"
          aria-orientation="vertical"
        >
          {/* User Info Header */}
          <div className="px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[var(--md-sys-color-primary)] rounded-full flex items-center justify-center text-white text-sm font-semibold shadow-sm flex-shrink-0">
                {getInitials(userData.firstName, userData.lastName)}
              </div>
              <div className="flex flex-col min-w-0 flex-1">
                <span className="text-sm font-medium text-gray-900">
                  {userData.firstName} {userData.lastName}
                </span>
                <span className="text-xs text-gray-500 truncate" title={userData.email}>
                  {userData.email}
                </span>
                <span className="px-2 text-xs text-[var(--md-sys-color-primary)] font-medium bg-[var(--md-sys-color-primary-container)] rounded-full !inline-block !w-fit mt-1">
                  {userData.userType}
                </span>
              </div>
            </div>
          </div>

          {/* Menu Items */}
          <div className="py-2">
            {selectedApp === 'mcp' && (
              <>
                {!oktaEnabled && (
                  <button
                    onClick={handleChangePassword}
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors group"
                    role="menuitem"
                  >
                    <div className="p-1 rounded-md bg-gray-100 group-hover:bg-gray-200 transition-colors">
                      <span className="mdi mdi-lock-reset mdi-18px"></span>
                    </div>
                    <span>Change Password</span>
                  </button>
                )}

                {showSiteSwitch() && (
                  <button
                    onClick={handleDefaultSite}
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors group"
                    role="menuitem"
                  >
                    <div className="p-1 rounded-md bg-gray-100 group-hover:bg-gray-200 transition-colors">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <span>Default Site</span>
                  </button>
                )}

                {checkPermissions('reports') && entities.length > 0 && (
                  <div className="relative">
                    <button
                      onClick={handleReports}
                      className="w-full flex items-center justify-between gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors group"
                      role="menuitem"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-1 rounded-md bg-gray-100 group-hover:bg-gray-200 transition-colors">
                          <span className="mdi mdi-chart-arc mdi-18px"></span>
                        </div>
                        <span>Reports</span>
                      </div>
                      <ChevronRight className={`w-4 h-4 transition-transform ${showReportsSubmenu ? 'rotate-90' : ''}`} />
                    </button>
                    {showReportsSubmenu && (
                      <div
                        ref={reportsSubmenuRef}
                        className="absolute left-full top-0 ml-1 w-48 bg-white border border-gray-200 rounded-lg shadow-xl z-50"
                      >
                        <div className="py-1">
                          {entities.map((entity: any, index: number) => (
                            <button
                              key={index}
                              onClick={() => handleReportEntity(entity)}
                              className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                              role="menuitem"
                            >
                              {entity.name || `Report ${index + 1}`}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {headerDropDownFields.map((field: any, index: number) => {
                  if (!checkPermissions(field.permCheck)) return null;
                  return (
                    <button
                      key={index}
                      onClick={() => handleDynamicField(field.name)}
                      className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors group"
                      role="menuitem"
                    >
                      <div className="p-1 rounded-md bg-gray-100 group-hover:bg-gray-200 transition-colors">
                        {field.icon ? (
                          <span className={field.icon} style={{ width: '16px', height: '16px', display: 'inline-block' }}></span>
                        ) : (
                          <User className="w-4 h-4" />
                        )}
                      </div>
                      <span>{field.name}</span>
                    </button>
                  );
                })}

                {canShowMCPConfigurator && (
                  <button
                    onClick={handleMCPConfigurator}
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors group"
                    role="menuitem"
                  >
                    <div className="p-1 rounded-md bg-gray-100 group-hover:bg-gray-200 transition-colors">
                      <span className="mdi mdi-file-code mdi-18px"></span>
                    </div>
                    <span>MCP Configurator</span>
                  </button>
                )}
              </>
            )}

            {selectedApp === 'feedx' && (
              <button
                onClick={handleMyProfile}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors group"
                role="menuitem"
              >
                <div className="p-1 rounded-md bg-gray-100 group-hover:bg-gray-200 transition-colors">
                  <Settings className="w-4 h-4" />
                </div>
                <div className="flex flex-col items-start">
                  <span>My Profile</span>
                </div>
              </button>
            )}

            {selectedApp === 'earn' && (
              <button
                onClick={handleProfileSettings}
                disabled
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-400 cursor-not-allowed hover:bg-gray-50 transition-colors group"
                role="menuitem"
                aria-disabled="true"
              >
                <div className="p-1 rounded-md bg-gray-100 group-hover:bg-gray-200 transition-colors">
                  <Settings className="w-4 h-4" />
                </div>
                <div className="flex flex-col items-start">
                  <span>Profile Settings</span>
                  <span className="text-xs text-gray-300">Coming soon</span>
                </div>
              </button>
            )}

            <div className="mx-4 my-2 border-t border-gray-100" />

            <div>
              <button
                type="button"
                onClick={() => setShowThemeSubmenu(!showThemeSubmenu)}
                className="w-full px-4 py-2.5 flex items-center justify-between text-left hover:bg-[--md-sys-color-surface-container-high] transition-colors text-sm text-gray-700"
                role="menuitem"
              >
                <div className="flex items-center gap-3">
                  {theme === 'dark' ? (
                    <Moon className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" />
                  ) : theme === 'light' ? (
                    <Sun className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" />
                  ) : (
                    <Monitor className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" />
                  )}
                  <span className="text-body-medium text-[--md-sys-color-on-surface]">Theme</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-body-small text-[--md-sys-color-on-surface-variant] capitalize">{theme}</span>
                  <ChevronRight
                    className={`w-4 h-4 text-[--md-sys-color-on-surface-variant] transition-transform duration-200 ${showThemeSubmenu ? 'rotate-90' : ''}`}
                  />
                </div>
              </button>
              {showThemeSubmenu && (
                <div className="mx-3 my-1 rounded-xl bg-[--md-sys-color-surface-container] overflow-hidden">
                  {themeOptions.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => {
                        setTheme(option.value);
                        setShowThemeSubmenu(false);
                      }}
                      className={`w-full px-4 py-2.5 flex items-center justify-between text-left transition-colors text-sm ${
                        theme === option.value
                          ? 'bg-[--md-sys-color-primary-container]'
                          : 'hover:bg-[--md-sys-color-surface-container-high]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={
                            theme === option.value
                              ? 'text-[--md-sys-color-on-primary-container]'
                              : 'text-[--md-sys-color-on-surface-variant]'
                          }
                        >
                          {option.icon}
                        </span>
                        <span
                          className={`text-body-medium ${
                            theme === option.value
                              ? 'text-[--md-sys-color-on-primary-container] font-medium'
                              : 'text-[--md-sys-color-on-surface]'
                          }`}
                        >
                          {option.label}
                        </span>
                      </div>
                      {theme === option.value && (
                        <Check className="w-4 h-4 text-[--md-sys-color-on-primary-container]" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="mx-4 my-2 border-t border-gray-100" />

            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors group"
              role="menuitem"
            >
              <div className="p-1 rounded-md bg-red-100 group-hover:bg-red-200 transition-colors">
                <LogOut className="w-4 h-4" />
              </div>
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}

      {showDefaultSiteModal && (
        <Dialog
          open={showDefaultSiteModal}
          onClose={() => setShowDefaultSiteModal(false)}
          title="Select Default Site"
          maxWidth="sm"
        >
          <div className="p-4">
            <DefaultSiteModalContent onClose={() => setShowDefaultSiteModal(false)} />
          </div>
        </Dialog>
      )}

      <Drawer
        open={isChangePasswordDrawerOpen}
        onClose={handleCloseChangePasswordDrawer}
        title="Change Password"
        showCloseButton={true}
        showBackdrop={true}
        closeOnBackdropClick={false}
        className="mcp-drawer-component bg-[--md-sys-color-surface] !min-w-[40rem] !rounded-none"
      >
        <ChangePassword onClose={handleCloseChangePasswordDrawer} />
      </Drawer>
    </div>
  );
};

const DefaultSiteModalContent: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  return (
    <div className="p-4">
      <p className="text-sm text-gray-600">Default Site selection functionality will be implemented here.</p>
      <div className="flex justify-end gap-2 pt-4">
        <Button variant="outlined" onClick={onClose}>Close</Button>
      </div>
    </div>
  );
};

