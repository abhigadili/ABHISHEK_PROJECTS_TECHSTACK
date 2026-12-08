import { Avatar, Button, Tooltip, Menu, Typography } from '@lm-org/rds';
import { Archive, CheckCircle, Coins, Edit, Eye, MessageSquare, MoreVertical, Share, User, Lock, MapPin, ChartBar, Power } from 'lucide-react';
import React, { useRef, useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { useMemberAccount } from '../../../hooks/useMemberAccount';
import { useReport } from '../../../hooks/useReport';
import { useSidenav } from '../../../contexts/SidenavContext';
import { useUiConfig } from '../../../hooks/useUiConfig';
import ChangePassword from '../../../components/core/ChangePassword';
import DefaultSite from '../../../components/account/default-site/DefaultSite';

const HeaderContent: React.FC = () => {
  const [showBasicMenu, setShowBasicMenu] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const basicMenuButtonRef = useRef<HTMLButtonElement>(null);

  // State for dynamic menu items
  const [username, setUsername] = useState<string>('');
  const [oktaEnabled, setOktaEnabled] = useState<boolean>(false);
  const [entities, setEntities] = useState<any[]>([]);
  const [enableSiteSwitch, setEnableSiteSwitch] = useState<boolean>(false);
  const [headerDropDownFields, setHeaderDropDownFields] = useState<any[]>([]);
  const [permissions, setPermissions] = useState<any>({});
  // const [menuOptions, setMenuOptions] = useState<any[]>([]);

  const navigate = useNavigate();
  const { getUser, logoutUser, fetchServerInfo } = useAuth();
  const { fetchReportItems } = useReport();
  const { openSidenav, setSidenavContent, setTitleOfDrawer, closeSidenav } = useSidenav();
  const { importConfig } = useUiConfig();
  const { getUserPermissions, pathPermissionMap, isAllowed } = useMemberAccount();

  const userExt = getUser('ext');

  // Helper function to convert MDI icon class to Lucide icon component
  const getIconFromMdiClass = (mdiClass: string) => {
    const iconMap: Record<string, React.ReactElement> = {
      'mdi-lock-reset': <Lock className="w-4 h-4" />,
      'mdi-map-marker': <MapPin className="w-4 h-4" />,
      'mdi-chart-arc': <ChartBar className="w-4 h-4" />,
      'mdi-power': <Power className="w-4 h-4" />,
    };

    // Extract icon name from class string (e.g., "mdi mdi-lock-reset mdi-18px" -> "mdi-lock-reset")
    const iconName = mdiClass.split(' ').find(cls => cls.startsWith('mdi-') && cls !== 'mdi-18px');
    return iconName ? iconMap[iconName] || <User className="w-4 h-4" /> : <User className="w-4 h-4" />;
  };

  // Check if site switch should be shown
  const showSiteSwitch = (): boolean => {
    const hasUpdatePermission = (permissions && permissions.MyAccount && permissions.MyAccount.update) || false;
    return hasUpdatePermission && enableSiteSwitch && userExt && userExt.siteAccess && userExt.siteAccess.length > 1;
  };

  // Check if user has permission
  const hasPermission = (path: string, type: string = 'read'): boolean => {
    const model = pathPermissionMap[path];
    return !!(permissions[model] && permissions[model][type]);
  };

  // Initialize and build menu options
  useEffect(() => {
    const initialize = async () => {
      // Import config
      const config = await importConfig();
      const fields = (config && config['header'] && config['header']['fields']) || [];
      setHeaderDropDownFields(fields);

      // Set Okta status
      const oktaStatus = sessionStorage.getItem('oktaEnabled') === 'true';
      setOktaEnabled(oktaStatus);
      setUsername(oktaStatus ? sessionStorage.getItem('RCX_username') || '' : sessionStorage.getItem('user') || '');

      // Get server info
      const sinfo = await fetchServerInfo();
      const siteSwitchEnabled = (sinfo && sinfo.SPECIAL_FLAGS && sinfo.SPECIAL_FLAGS.indexOf('siteSwitchEnable') !== -1) || false;
      setEnableSiteSwitch(siteSwitchEnabled);

      // Fetch report items
      try {
        const reportData = await fetchReportItems();
        setEntities(reportData || []);
      } catch (error) {
        console.error('Error fetching reports:', error);
      }

      // Get permissions
      try {
        const perms = await getUserPermissions();
        setPermissions(perms);
      } catch (error) {
        console.error('Error fetching permissions:', error);
      }
    };

    initialize();
  }, []);

  // Get user initials
  const getInitials = (firstName: string, lastName: string) => {
    if (!firstName && !lastName) return 'UN';
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const menuOptions = useMemo(() => {
    // Define helper functions inside useMemo to avoid dependency issues
    const showSiteSwitch = (): boolean => {
      const hasUpdatePermission = (permissions && permissions.MyAccount && permissions.MyAccount.update) || false;
      return hasUpdatePermission && enableSiteSwitch && userExt && userExt.siteAccess && userExt.siteAccess.length > 1;
    };

    const hasPermission = (path: string, type: string = 'read'): boolean => {
      const model = pathPermissionMap[path];
      return !!(permissions[model] && permissions[model][type]);
    };

    const options: any[] = [];

    // Change Password
    if (!oktaEnabled) {
      options.push({
        label: 'Change Password',
        value: 'change-password',
        leftIcon: getIconFromMdiClass('mdi mdi-lock-reset mdi-18px'),
        onClick: () => {
          setTitleOfDrawer('Change Password');
          setSidenavContent(<ChangePassword onClose={closeSidenav} />);
          openSidenav();
          setShowBasicMenu(false);
        }
      });
    }

    // Default Site
    if (showSiteSwitch()) {
      options.push({
        label: 'Default Site',
        value: 'default-site',
        leftIcon: getIconFromMdiClass('mdi mdi-map-marker mdi-18px'),
        onClick: () => {
          setTitleOfDrawer('Select Default Site');
          setSidenavContent(<DefaultSite />);
          openSidenav();
          setShowBasicMenu(false);
        }
      });
    }

    // Reports
    if (hasPermission('reports') && entities.length > 0) {
      options.push({
        label: 'Reports',
        value: 'reports',
        leftIcon: getIconFromMdiClass('mdi mdi-chart-arc mdi-18px'),
        onClick: () => {
          navigate('./reports');
          setShowBasicMenu(false);
        }
      });
    }

    // Dynamic items from config
    headerDropDownFields.forEach((field: any) => {
      if (hasPermission(field.permCheck)) {
        options.push({
          label: field.name,
          value: field.name.toLowerCase().replace(/\s+/g, '-'),
          leftIcon: field.icon ? (
            <span className={field.icon} style={{ width: '16px', height: '16px', display: 'inline-block' }}></span>
          ) : <User className="w-4 h-4" />,
          onClick: () => {
            if (field.name === 'File Uploads') {
              navigate('/file-uploads');
            }
            setShowBasicMenu(false);
          }
        });
      }
    });

    // Logout
    options.push({
      label: 'Logout',
      value: 'logout',
      leftIcon: getIconFromMdiClass('mdi mdi-power mdi-18px'),
      onClick: () => {
        setShowBasicMenu(false);
        logoutUser();
      }
    });

    return options;
  }, [
    oktaEnabled,
    enableSiteSwitch,
    userExt,
    permissions,
    entities,
    headerDropDownFields,
    pathPermissionMap,
    navigate,
    openSidenav,
    setSidenavContent,
    logoutUser
  ]);

  return (
    <div className="flex flex-col justify-center px-6 gap-2 max-w-md mx-auto">
      <div className="flex justify-between rounded-xl">

        <button
          onClick={() => setShowBasicMenu(!showBasicMenu)}
          ref={basicMenuButtonRef}
          className="flex items-center gap-2 w-full text-left"
        >
          <Avatar size="md">
            {username?.split('/').length > 1 ? getInitials(username?.split('/')[0], username?.split('/')[1]): <User className="w-5 h-5" />}
          </Avatar>

          <div>
            {/* <p className="font-medium text-[--md-sys-color-on-surface]">
              {username}
            </p> */}
            <Typography variant="title-small" as="h5">{username}</Typography>
          </div>
        </button>
        <div className="relative">

          <Menu
            open={showBasicMenu}
            onClose={() => setShowBasicMenu(false)}
            anchorEl={basicMenuButtonRef.current}
            options={menuOptions}
          />
        </div>
      </div>
    </div>
  );
}

export default HeaderContent;