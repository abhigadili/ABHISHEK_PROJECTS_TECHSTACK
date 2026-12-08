import { AppWrapper, NavigationItem, ThemeProvider } from '@lm-org/rds';
import '@lm-org/rds/css';
import {
  setSelectedApp,
  useAppDispatch,
  useAppSelector,
  validateAuth,
} from '@rcx-mstudio/shared-components';
import { setPermissions } from '../../../feedx/src/redux/slices/commonServiceSlice';
import { usePermissions } from '@rcx-mstudio/shared-permissions';
import {
  BarChart3,
  Database,
  FileText,
  History,
  Home,
  // Import generic icons from lucide instead
  LayoutDashboard,
  Link2,
  MoreHorizontal,
  Network,
  Shield,
  TrendingUp,
  Users,
  Layout,
} from 'lucide-react';
import * as React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Header } from './Header';
import { MainContent } from './components/MainContent';
import { useMemo, useState, useEffect, useRef } from 'react';
import { useAuthContext } from '../../../feedx/src/AppConfig';

// Declare global navigation guard function
declare global {
  interface Window {
    navigationGuardCheck?: (
      path: string,
      navigate: (path: string) => void
    ) => void;
  }
}

// Permission mapping for feedx navigation items
const feedxNavPermissions: Record<string, { resource: string; actions: string[] } | null> = {
  dashboard: null, // Dashboard is always visible (no permission check)
  partners: { resource: 'FX_Partner', actions: ['read'] },
  connections: { resource: 'FX_Connection', actions: ['read'] },
  templates: { resource: 'FX_IntegrationTemplate', actions: ['read'] },
  integrations: { resource: 'FX_Integration', actions: ['read'] },
  'run-history': { resource: 'FX_RunHistory', actions: ['read'] },
};

// App configuration with proper IApp interface
export const appOptions = [
  {
    id: 'feedx',
    name: 'FeedX',
    description: 'FeedXChange Portal',
    icon: <Database className="w-6 h-6" />,
    isRemote: true,
    status: 'active' as const,
    defaultPath: '/feedx/dashboard',
    navigationItems: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        description: 'FeedX Dashboard',
        icon: LayoutDashboard, // Using Lucide icon
        path: '/feedx/dashboard',
      },
      {
        id: 'partners',
        label: 'Partners',
        description: 'Manage partners',
        icon: Users, // Using Lucide icon
        path: '/feedx/partners',
      },
      {
        id: 'connections',
        label: 'Connections',
        description: 'Manage connections',
        icon: Link2, // Using Lucide icon
        path: '/feedx/connections',
      },
      {
        id: 'templates',
        label: 'Templates',
        description: 'Manage templates',
        icon: FileText, // Using Lucide icon
        path: '/feedx/templates',
      },
      {
        id: 'integrations',
        label: 'Integrations',
        description: 'Manage integrations',
        icon: Network, // Using Lucide icon
        path: '/feedx/integrations',
      },
      {
        id: 'run-history',
        label: 'Run History',
        description: 'Manage Run History',
        icon: History, // Using Lucide icon
        path: '/feedx/run-history',
      },
    ],
  },
  {
    id: 'earn',
    name: 'Earn & Burn',
    description: 'Earn and Burn Management Portal',
    icon: <BarChart3 className="w-6 h-6" />,
    isRemote: true,
    status: 'active' as const,
    defaultPath: '/earn/dashboard',
    navigationItems: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        description: 'Earn Dashboard',
        icon: Home,
        path: '/earn/dashboard',
      },
      {
        id: 'earnings',
        label: 'Earn & Burn Overview',
        description: 'Points earning and redemption overview',
        icon: TrendingUp,
        path: '/earn/earnings',
      },
      {
        id: 'reports',
        label: 'Advanced Rules',
        description: 'Coming Soon - Configure advanced earning and burning rules',
        icon: Shield,
        path: '/earn/advanced-rules',
        disabled: true,
        isDisabled: true,
      },
      {
        id: 'others',
        label: 'Others',
        description: 'Coming Soon - Additional settings and configurations',
        icon: MoreHorizontal,
        path: '/earn/others',
        disabled: true,
        isDisabled: true,
      },
    ],
  },
  {
    id: 'mcp',
    name: 'Member Care Portal',
    description: 'Member Care Portal Application',
    icon: <Layout className="w-6 h-6" />,
    isRemote: true,
    status: 'active' as const,
    defaultPath: '/mcp/dashboard',
    navigationItems: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        description: 'MCP Dashboard',
        icon: LayoutDashboard,
        path: '/mcp/dashboard',
      },
      {
        id: 'file-uploads',
        label: 'File Uploads',
        description: 'Manage file uploads',
        icon: FileText,
        path: '/mcp/file-uploads',
      },
      {
        id: 'reports',
        label: 'Reports',
        description: 'View reports',
        icon: FileText,
        path: '/mcp/reports',
      },
    ],
  },
];

// Permission mapping for app-level access
const appPermissions: Record<string, { resource: string; actions: string[] } | null> = {
  feedx: { resource: 'FX_UI', actions: ['read'] },
  mcp: { resource: 'MCPUI', actions: ['read'] },
  earn: null, // Earn app - no permission check (or add permission if needed)
};

// Function to mark apps as disabled based on permissions (instead of filtering them out)
const getAppOptionsWithPermissions = (checkPerms: (perms: Record<string, string[]>) => boolean) => {
  return appOptions.map((app) => {
    const permission = appPermissions[app.id];
    
    // If no permission required, always enabled
    if (!permission) {
      return app;
    }
    
    // Check if user has the required permission
    const hasPermission = checkPerms({ [permission.resource]: permission.actions });
    
    // If user doesn't have permission, mark app as disabled
    if (!hasPermission) {
      return {
        ...app,
        status: 'disabled' as 'active' | 'disabled', // Set status to disabled so it appears in disabled filter
        disabled: true,
        isDisabled: true,
      } as typeof app & { status: 'disabled'; disabled: boolean; isDisabled: boolean };
    }
    
    return app;
  });
};

// Function to get current app based on selectedApp
const getCurrentApp = (selectedApp: string, appOptionsWithPermissions: (typeof appOptions[0] & { status?: 'active' | 'disabled'; disabled?: boolean; isDisabled?: boolean })[]) => {
  // Find the selected app, or find the first enabled app
  const selectedAppOption = appOptionsWithPermissions.find(app => app.id === selectedApp);
  
  // If selected app is disabled, find first enabled app
  if (selectedAppOption && (
    (selectedAppOption as any).status === 'disabled' || 
    (selectedAppOption as any).disabled || 
    (selectedAppOption as any).isDisabled
  )) {
    const enabledApp = appOptionsWithPermissions.find(app => 
      (app as any).status === 'active' && 
      !(app as any).disabled && 
      !(app as any).isDisabled
    );
    return enabledApp || appOptionsWithPermissions[0];
  }
  
  return selectedAppOption || appOptionsWithPermissions[0];
};

// Header Content Component
const HeaderContent: React.FC<{ apps?: typeof appOptions }> = ({ apps }) => {
  return <Header apps={apps} />;
};

export function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const selectedApp = useAppSelector(state => state.app.selectedApp);
  const isAuthenticated = useAppSelector(state => state.auth.isAuthenticated);
  // Get permissions from Redux store
  const storePermissions = useAppSelector(state => state.commonService?.permissions || {});
  
  // Get config from AuthContext
  const { config, isLoading: configLoading } = useAuthContext();
  
  // State for MCP account navigation and side nav
  const [mcpAccountNavItems, setMcpAccountNavItems] = useState<NavigationItem[]>([]);
  const [showAppWrapperSideNav, setShowAppWrapperSideNav] = useState(false);
  
  // Use refs to track previous values and prevent unnecessary updates
  const prevAccountNavItemsRef = useRef<string>('');
  const prevShowSideNavRef = useRef<boolean | undefined>(undefined);

  // Setup permissions hook for filtering navigation items
  const fetchPermissions = useMemo(() => {
    return async () => {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      if (!token) {
        return {};
      }

      try {
        // Try to get API base URL from config or use default
        let apiBaseUrl = config?.REST_URL || '';

        const response = await axios.get(`${apiBaseUrl}/api/acl/permissions`, {
          headers: { Authorization: `Bearer ${token}` },
          params: {
            locale: 'en',
            offset: String(-new Date().getTimezoneOffset()),
          },
        });
        const permissions = response.data?.permissions || {};
        
        
        return permissions;
      } catch (error) {
        console.warn('Failed to fetch permissions:', error);
        return {};
      }
    };
  }, [config?.REST_URL]);

  // Use permissions from store if available, otherwise use the hook's internal state
  const { checkPerms, isAllowed, updatePermissions, permissions } = usePermissions({
    permissions: Object.keys(storePermissions).length > 0 ? storePermissions : undefined,
    fetchPermissions,
    enableCache: true,
    cacheTTL: 5 * 60 * 1000, // 5 minutes
    defaultPermission: false,
  });

  // Load permissions when authenticated to ensure they're available for synchronous checks
  useEffect(() => {
    if (isAuthenticated) {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      if (token) {
        // If permissions are not in store, fetch and store them
        if (!storePermissions || Object.keys(storePermissions).length === 0) {
          fetchPermissions().then((perms) => {
            if (perms && Object.keys(perms).length > 0) {
              // Update both the hook and the Redux store
              updatePermissions(perms);
              dispatch(setPermissions({ permissions: perms }));
            }
          });
        } else {
          // If permissions are in store, sync them with the hook
          updatePermissions(storePermissions);
        }
      }
    }
  }, [isAuthenticated, updatePermissions, fetchPermissions, dispatch, storePermissions]);

  // Get appOptions with permissions applied (apps without permission will be disabled)
  // Include permissions in dependencies to ensure recalculation when permissions are loaded
  const appOptionsWithPermissions = useMemo(() => {
    return getAppOptionsWithPermissions(checkPerms);
  }, [checkPerms, permissions, storePermissions]);

  // Listen for MCP navigation updates
  useEffect(() => {
    const handleMcpNavUpdate = (event: CustomEvent) => {
      if (event.detail?.accountNavItems) {
        const newItemsStr = JSON.stringify(event.detail.accountNavItems);
        if (prevAccountNavItemsRef.current !== newItemsStr) {
          prevAccountNavItemsRef.current = newItemsStr;
          setMcpAccountNavItems(event.detail.accountNavItems);
        }
      }
      if (event.detail?.showSideNav !== undefined) {
        if (prevShowSideNavRef.current !== event.detail.showSideNav) {
          prevShowSideNavRef.current = event.detail.showSideNav;
          setShowAppWrapperSideNav(event.detail.showSideNav);
        }
      }
    };

    window.addEventListener('mcp-nav-update', handleMcpNavUpdate as EventListener);
    return () => {
      window.removeEventListener('mcp-nav-update', handleMcpNavUpdate as EventListener);
    };
  }, []); // Empty deps - refs don't need to be in deps

  // Initialize selected app based on current URL and filtered app options
  useEffect(() => {
    const path = location.pathname;
    let targetApp = 'feedx';

    if (path.startsWith('/feedx')) {
      targetApp = 'feedx';
    } else if (path.startsWith('/earn')) {
      targetApp = 'earn';
    } else if (path.startsWith('/mcp')) {
      targetApp = 'mcp';
    }

    // Check if target app is enabled, if not use first enabled app
    const targetAppOption = appOptionsWithPermissions.find(app => app.id === targetApp);
    const isTargetAppEnabled = targetAppOption && 
      (targetAppOption as any).status === 'active' &&
      !(targetAppOption as any).disabled && 
      !(targetAppOption as any).isDisabled;
    
    const enabledApp = appOptionsWithPermissions.find(app => 
      (app as any).status === 'active' &&
      !(app as any).disabled && 
      !(app as any).isDisabled
    );
    const appToSelect = isTargetAppEnabled ? targetApp : (enabledApp?.id || 'feedx');

    // Update selected app if it's different from current selection
    if (selectedApp !== appToSelect) {
      dispatch(setSelectedApp(appToSelect));
    }
  }, [location.pathname, dispatch, selectedApp, appOptionsWithPermissions]);

  // Update showSideNav for non-MCP apps only
  // MCP manages its own showSideNav via mcp-nav-update events
  useEffect(() => {
    if (selectedApp !== 'mcp') {
      setShowAppWrapperSideNav(true);
    } else if (selectedApp === 'mcp') {
      setShowAppWrapperSideNav(
        !location.pathname.includes('/mcp/dashboard') &&
        !location.pathname.includes('/mcp/file-uploads')
      );
    }
  }, [selectedApp]);

  // Initialize authentication state on app load
  useEffect(() => {
    // Check for the presence of a valid token
    const hasToken = !!sessionStorage.getItem('token') || !!localStorage.getItem('token');

    // Only validate auth if we have a token
    if (hasToken) {
      dispatch(validateAuth());
    }
  }, [dispatch]);

  // // Redirect if user tries to access FeedX without permission
  // useEffect(() => {
  //   if (isAuthenticated && location.pathname.startsWith('/feedx')) {
  //     const hasFeedXAccess = checkPerms({ FX_UI: ['read'] });
  //     if (!hasFeedXAccess) {
  //       navigate('/earn/dashboard', { replace: true });
  //     }
  //   }
  // }, [location.pathname, isAuthenticated, checkPerms, navigate]);


  // Handle navigation
  const handleNavigationChange = (navItem: NavigationItem) => {
    // Check if the navigation item is disabled
    if ((navItem as any).disabled || (navItem as any).isDisabled) {
      // Show coming soon message for disabled items
      alert('Coming Soon! This feature is currently under development.');
      return;
    }

    // Check if the app itself is disabled
    if (navItem.path) {
      let appId = '';
      if (navItem.path.startsWith('/feedx')) {
        appId = 'feedx';
      } else if (navItem.path.startsWith('/mcp')) {
        appId = 'mcp';
      } else if (navItem.path.startsWith('/earn')) {
        appId = 'earn';
      }

      if (appId) {
        const app = appOptionsWithPermissions.find(a => a.id === appId);
        if (app && ((app as any).disabled || (app as any).isDisabled)) {
          alert('You do not have permission to access this application.');
          return;
        }
      }
    }

    // Navigate to the selected route
    if (navItem.path) {
      // For feedx routes, check if we can navigate safely
      if (navItem.path.startsWith('/feedx') || navItem.path.startsWith('/mcp')) {
        // Check if there's a global navigation guard function available
        if (window.navigationGuardCheck) {
          window.navigationGuardCheck(navItem.path, navigate);
        } else {
          navigate(navItem.path);
        }
      } else {
        navigate(navItem.path);
      }
    } else {
      console.error('Path is missing for the navigation item.');
    }
  };

   // Get current app object with dynamic navigation items
  const currentApp = useMemo(() => {
    const baseApp = getCurrentApp(selectedApp, appOptionsWithPermissions);
    
    // If the selected app is not found, use the first available app
    if (!baseApp) {
      const enabledApp = appOptionsWithPermissions.find(app => 
        (app as any).status === 'active' &&
        !(app as any).disabled && 
        !(app as any).isDisabled
      );
      return enabledApp || appOptionsWithPermissions[0] || appOptions[0];
    }
    
    // For MCP, use accountNavItems when on account routes
    if (selectedApp === 'mcp' && location.pathname.includes('/mcp/account')) {
      return {
        ...baseApp,
        navigationItems: mcpAccountNavItems.length > 0 
          ? mcpAccountNavItems 
          : baseApp.navigationItems,
      };
    }
    
    // For feedx, filter navigation items based on permissions
    if (selectedApp === 'feedx') {
      const filteredNavItems = baseApp.navigationItems.filter((item) => {
        const permission = feedxNavPermissions[item.id];
        
        // If no permission required (e.g., dashboard), always show
        if (!permission) {
          return true;
        }
        
        // Check if user has the required permission
        return checkPerms({ [permission.resource]: permission.actions });
      });
      
      return {
        ...baseApp,
        navigationItems: filteredNavItems,
      };
    }
    
    return baseApp;
  }, [selectedApp, location.pathname, mcpAccountNavItems, checkPerms, appOptionsWithPermissions]);


  // If on login or logout page, render only the component without AppWrapper
  if (location.pathname === '/login' || location.pathname === '/logout') {
    return (
      <React.Suspense fallback={null}>
        <ThemeProvider>
          <MainContent />
        </ThemeProvider>
      </React.Suspense>
    );
  }

  // If not authenticated and not on special pages, redirect to login with returnUrl
  if (!isAuthenticated &&
    location.pathname !== '/login' &&
    location.pathname !== '/logout' &&
    location.pathname !== '/stub.html') {
    const returnUrl = encodeURIComponent(location.pathname + location.search);
    navigate(`/login?returnUrl=${returnUrl}`);
    return null;
  }

  return (
    <ThemeProvider>
      <React.Suspense fallback={null}>
        <div className="bg-[--md-sys-color-surface]">
          <AppWrapper
            currentApp={currentApp}
            headerContent={<HeaderContent apps={appOptionsWithPermissions} />}
            mainContent={<MainContent />}
            onNavigationChange={handleNavigationChange}
            showSideNav={showAppWrapperSideNav}
            className= {`app-wrapper-mstudio current-app-${selectedApp || ''}`}
            hideUserMenu={true}
          />
        </div>
      </React.Suspense>
    </ThemeProvider>
  );
}

export default App;
