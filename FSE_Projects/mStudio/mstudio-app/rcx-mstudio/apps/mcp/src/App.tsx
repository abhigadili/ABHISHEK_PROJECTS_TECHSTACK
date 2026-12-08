import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Box, ThemeProvider, Toast } from '@lm-org/rds';
import type { NavigationItem } from '@lm-org/rds';
import '@lm-org/rds/css';
import './styles.scss';

// Import guards
import { AuthGuard } from './guards/AuthGuard';
import { RouteGuard } from './guards/RouteGuard';
import { Dashboard, Redirect, Reports, ResetPassword } from './components/core';
import { FileUploads } from './components/account/file-uploads';

// Import account child components
import { AccountSummary } from './components/account/account-summary';
import { PointsSummary } from './components/account/points-summary';
import { Coupons } from './components/account/coupons';
import { MemberPricing } from './components/account/member-pricing';
import { Rewards } from './components/account/rewards';
import { PurchaseHistory } from './components/account/purchase-history';
import { ServiceNotes } from './components/account/service-notes';
import { Segments } from './components/account/segments';
import { Preferences } from './components/account/preferences';
import { TermsAndConditions } from './components/account/terms-and-conditions';
import { AdjustmentHistory } from './components/account/adjustment-history';
import { StreaksSummary } from './components/account/streaks-summary';
import { TransferSummary } from './components/account/transfer-summary';
import { TierHistory } from './components/account/tier-history';
import { LoyaltyId } from './components/account/loyalty-id';
import { TransactionHistory } from './components/account/transaction-history';
import { Aggregates } from './components/account/aggregates';
import { MergeHistory } from './components/account/merge-history';
import { Streaks } from './components/account/streaks';
import { Drawer } from '@lm-org/rds';
import { setAppWrapperShowSideNav, setShowToasterTypeAndMessage } from './store/slices/memberSlice';
import { useAppDispatch, useAppSelector } from './store/hooks';

import { useAuth, useMemberAccount, useUiConfig } from './hooks';
import { Account } from './components/account/account';
import Spinner from './components/Loader/Spinner';
import { SidenavProvider, useSidenav } from './contexts/SidenavContext';
import { AuthProvider } from './contexts/AuthContext';
import { LoaderProvider } from './components/Loader/LoaderContext';



const AccountSummaryIcon = () => <span className="mdi mdi-account mdi-18px !text-[20px]"></span>;
const PointSummaryIcon = () => <span className="mdi mdi-star mdi-18px !text-[20px]"></span>;
const CouponsIcon = () => <span className="mdi mdi-ticket-percent mdi-18px !text-[20px]"></span>;
const MemberPricingIcon = () => <span className="mdi mdi-wallet-giftcard mdi-18px !text-[20px]"></span>;
const ActivityHistoryIcon = () => <span className="mdi mdi-history mdi-18px !text-[20px]"></span>;
const TransactionHistoryIcon = () => <span className="mdi mdi-note-multiple-outline mdi-18px !text-[20px]"></span>;
const AdjustmentHistoryIcon = () => <span className="mdi mdi-timetable mdi-18px !text-[20px]"></span>;
const TransferSummaryIcon = () => <span className="mdi mdi-transfer mdi-18px !text-[20px]"></span>;
const MergeHistoryIcon = () => <span className="mdi mdi-link-variant mdi-18px !text-[20px]"></span>;
const TierHistoryIcon = () => <span className="mdi mdi-account-clock mdi-18px !text-[20px]"></span>;
const RewardsIcon = () => <span className="mdi mdi-gift mdi-18px !text-[20px]"></span>;
const StreaksIcon = () => <span className="mdi mdi-view-module mdi-18px !text-[20px]"></span>;
const SegmentsIcon = () => <span className="mdi mdi-chart-pie mdi-18px !text-[20px]"></span>;
const PreferencesIcon = () => <span className="mdi mdi-checkbox-multiple-marked mdi-18px !text-[20px]"></span>;
const TermsAndConditionsIcon = () => <span className="mdi mdi-clipboard mdi-18px !text-[20px]"></span>;
const ServiceNotesIcon = () => <span className="mdi mdi-format-list-text mdi-18px !text-[20px]"></span>;
const LoyaltyIdIcon = () => <span className="mdi mdi-tag-heart mdi-18px !text-[20px]"></span>;
const AggregatesIcon = () => <span className="mdi mdi-chart-bar mdi-18px !text-[20px]"></span>;

// Static navigation items configuration (without labels)
const NAV_ITEMS_CONFIG = [
  { path: 'account-summary', icon: AccountSummaryIcon, permissionsPath: 'main-ui', defaultLabel: 'Account Summary' },
  { path: 'point-summary', icon: PointSummaryIcon, permissionsPath: 'point-summary', defaultLabel: 'Points Summary' },
  { path: 'coupons', icon: CouponsIcon, permissionsPath: 'coupons', defaultLabel: 'Coupons' },
  { path: 'member-pricing', icon: MemberPricingIcon, permissionsPath: 'member-pricing', defaultLabel: 'Member Pricing' },
  { path: 'purchase-history', icon: ActivityHistoryIcon, permissionsPath: 'purchase-history', defaultLabel: 'Activity History' },
  { path: 'transaction-history', icon: TransactionHistoryIcon, permissionsPath: 'transaction-history', defaultLabel: 'Transaction History' },
  { path: 'adjustment-history', icon: AdjustmentHistoryIcon, permissionsPath: 'adjustment-history', defaultLabel: 'Adjustment History' },
  { path: 'transfer-summary', icon: TransferSummaryIcon, permissionsPath: 'transfer-summary', defaultLabel: 'Transfer Summary' },
  { path: 'merge-history', icon: MergeHistoryIcon, permissionsPath: 'merge-history', defaultLabel: 'Merge History' },
  { path: 'tier-history', icon: TierHistoryIcon, permissionsPath: 'tier-history', defaultLabel: 'Tier History' },
  { path: 'rewards', icon: RewardsIcon, permissionsPath: 'rewards', defaultLabel: 'Rewards' },
  { path: 'streaks-summary', icon: StreaksIcon, permissionsPath: 'streaks-summary', defaultLabel: 'Streaks' },
  { path: 'segments', icon: SegmentsIcon, permissionsPath: 'segments', defaultLabel: 'Segments' },
  { path: 'preferences', icon: PreferencesIcon, permissionsPath: 'preferences', defaultLabel: 'Preferences' },
  { path: 'terms-conditions', icon: TermsAndConditionsIcon, permissionsPath: 'terms-conditions', defaultLabel: 'Terms & Conditions' },
  { path: 'service-notes', icon: ServiceNotesIcon, permissionsPath: 'service-notes', defaultLabel: 'Service Notes' },
  { path: 'loyalty-id', icon: LoyaltyIdIcon, permissionsPath: 'loyalty-id', defaultLabel: 'Loyalty Id' },
  { path: 'aggregates', icon: AggregatesIcon, permissionsPath: 'aggregates', defaultLabel: 'Aggregates' }
] as const;

const AppContent: React.FC = () => {
  const dispatch = useAppDispatch();
  const { fetchGraphApiUrl } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { isOpen, closeSidenav, sidenavContent, titleOfDrawer } = useSidenav();
  // const showAppWrapperSideNav = useAppSelector((state) => !!state.member?.showAppWrapperSideNav);
  const [showAppWrapperSideNav, setShowAppWrapperSideNav] = useState<boolean>(false);
  const showToasterTypeAndMessage: { type: 'info' | 'success' | 'warning' | 'error' | '', message: string } = useAppSelector((state) => state.member?.showToasterTypeAndMessage || { type: '', message: '' });

  // Add hooks for account navigation
  const { getUserPermissions, pathPermissionMap } = useMemberAccount();
  const { getConfig, getConfigKeys } = useUiConfig();
  const [accountLabels, setAccountLabels] = useState<any>({});
  const [accountPermissions, setAccountPermissions] = useState<any>({});
  const [displayConfig, setDisplayConfig] = useState<string[]>([]);
  const [currentPageName, setCurrentPageName] = useState<string>('');

  useEffect(() => {
    // Initialize authentication services
    fetchGraphApiUrl();
  }, [fetchGraphApiUrl]);

  useEffect(() => {
    closeSidenav();
    const shouldShow = location.pathname?.includes('account');
    setCurrentPageName(location.pathname || '');
    // Dispatch event to host instead of Redux
    window.dispatchEvent(new CustomEvent('mcp-nav-update', {
      detail: { showSideNav: shouldShow }
    }));
  }, [location.pathname]);

  // Fetch account config and permissions when on account route
  useEffect(() => {
    const fetchAccountConfig = async () => {
      if (location.pathname.startsWith('/mcp/account')) {
        setShowAppWrapperSideNav(true);
        const accountConfig = await getConfig('account');
        const configKeys = getConfigKeys();
        // const configKeys = accountConfig ? Object.keys(accountConfig).filter(key => 
        //   key !== 'bread-crumb' && key !== 'bread-crumb-ext' && key !== 'labels' && key !== 'memberTag'
        // ) : [];
        setDisplayConfig(configKeys);
        setAccountLabels(accountConfig?.labels || {});
        const perms = await getUserPermissions();
        setAccountPermissions(perms);
      }
      else {
        setShowAppWrapperSideNav(false);
      }
    };
    fetchAccountConfig();
  }, [location.pathname, getConfig, getUserPermissions]);

  // Extract memberId with useMemo
  const memberId = useMemo(() => {
    if (!location.pathname.startsWith('/mcp/account')) return null;
    return location.pathname.split('/')[3] || null;
  }, [location.pathname]);

  // Memoize account navigation items
  const accountNavItems = useMemo((): NavigationItem[] => {
    if (!location.pathname.startsWith('/mcp/account') || !memberId) {
      return [];
    }

    // Build navItems with dynamic labels
    const navItems = NAV_ITEMS_CONFIG.map(item => ({
      ...item,
      label: accountLabels[item.path] || item.defaultLabel,
    }));

    // Filter and map in a single pass for better performance
    return navItems
      .filter((item) => {
        // Early return for main-ui (always show)
        if (item.permissionsPath === 'main-ui') {
          return true;
        }

        // Check display config
        if (!displayConfig.includes(item.permissionsPath)) {
          return false;
        }

        // Check permissions
        if (!accountPermissions || Object.keys(accountPermissions).length === 0) {
          return false;
        }

        const model = pathPermissionMap[item.permissionsPath];
        return accountPermissions[model]?.read === true;
      })
      .map((item) => ({
        id: item.path,
        label: item.label,
        icon: item.icon,
        path: `/mcp/account/${memberId}/${item.path}`,
      }));
  }, [
    location.pathname,
    memberId,
    accountLabels,
    accountPermissions,
    displayConfig,
    pathPermissionMap
  ]);

  // Use ref to track previous values and prevent duplicate dispatches
  const prevAccountNavItemsRef = useRef<string>('');
  const prevPathnameRef = useRef<string>('');

  // Dispatch accountNavItems to host when they change
  useEffect(() => {
    const currentPathname = location.pathname;
    const currentItemsStr = JSON.stringify(accountNavItems);

    // Only dispatch if something actually changed
    if (prevPathnameRef.current === currentPathname &&
      prevAccountNavItemsRef.current === currentItemsStr) {
      return; // Skip dispatch if nothing changed
    }

    prevPathnameRef.current = currentPathname;
    prevAccountNavItemsRef.current = currentItemsStr;

    if (currentPathname.startsWith('/mcp/account')) {
      window.dispatchEvent(new CustomEvent('mcp-nav-update', {
        detail: {
          accountNavItems: accountNavItems,
          showSideNav: !!accountNavItems.length
        }
      }));
    } else {
      // Clear account nav items when not on account routes
      window.dispatchEvent(new CustomEvent('mcp-nav-update', {
        detail: {
          accountNavItems: [],
          showSideNav: false
        }
      }));
    }
  }, [accountNavItems, location.pathname]);

  const updateShowToasterTypeToEmpty = () => {
    dispatch(setShowToasterTypeAndMessage({ type: '', message: '' }));
  }

  // Main content with routes
  const mainContent = (
    <>
      {showAppWrapperSideNav && <Account></Account>}
      <div className={`${currentPageName.includes('mcp/dashboard') ? 'space-y-1px-2 h-full': 'space-y-6 py-5 px-5'} bg-[--md-sys-color-surface]`}>
        <div className = {`${currentPageName.includes('mcp/dashboard') ? 'h-full': ''} bg-[--md-sys-color-surface]`}> 
          {/* border-[var(--md-sys-color-shadow)] */}
          <Box sx={{ flexGrow: 1, overflow: 'auto', height: '100%' }}>
            <Routes>
              <Route path="/" element={<Redirect />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/reports" element={<AuthGuard> <RouteGuard> <Reports /> </RouteGuard> </AuthGuard>} />
              <Route path="/file-uploads" element={<AuthGuard> <RouteGuard> <FileUploads /> </RouteGuard> </AuthGuard>} />
              <Route path="/dashboard" element={<AuthGuard> <Dashboard /> </AuthGuard>} />

              {/* Account route - renders Account component wrapper */}
              {/* <Route path="/account/:id" element={<AuthGuard> <Account /> </AuthGuard>} /> */}

              {/* Account child routes - render directly in mainContent */}
              <Route path="/account/:id/account-summary" element={<AuthGuard> <AccountSummary /> </AuthGuard>} />
              <Route path="/account/:id/point-summary" element={<AuthGuard> <RouteGuard><PointsSummary /></RouteGuard> </AuthGuard>} />
              <Route path="/account/:id/coupons" element={<AuthGuard> <RouteGuard><Coupons /></RouteGuard> </AuthGuard>} />
              <Route path="/account/:id/member-pricing" element={<AuthGuard> <RouteGuard><MemberPricing /></RouteGuard> </AuthGuard>} />
              <Route path="/account/:id/rewards" element={<AuthGuard> <RouteGuard><Rewards /></RouteGuard> </AuthGuard>} />
              <Route path="/account/:id/purchase-history" element={<AuthGuard> <RouteGuard><PurchaseHistory /></RouteGuard> </AuthGuard>} />
              <Route path="/account/:id/service-notes" element={<AuthGuard> <RouteGuard><ServiceNotes /></RouteGuard> </AuthGuard>} />
              <Route path="/account/:id/segments" element={<AuthGuard> <RouteGuard><Segments /></RouteGuard> </AuthGuard>} />
              <Route path="/account/:id/preferences" element={<AuthGuard> <RouteGuard><Preferences /></RouteGuard> </AuthGuard>} />
              <Route path="/account/:id/terms-conditions" element={<AuthGuard> <RouteGuard><TermsAndConditions /></RouteGuard> </AuthGuard>} />
              <Route path="/account/:id/adjustment-history" element={<AuthGuard> <RouteGuard><AdjustmentHistory /></RouteGuard> </AuthGuard>} />
              <Route path="/account/:id/streaks-summary" element={<AuthGuard> <RouteGuard><Streaks /></RouteGuard> </AuthGuard>} />
              <Route path="/account/:id/transfer-summary" element={<AuthGuard> <RouteGuard><TransferSummary /></RouteGuard> </AuthGuard>} />
              <Route path="/account/:id/tier-history" element={<AuthGuard> <RouteGuard><TierHistory /></RouteGuard> </AuthGuard>} />
              <Route path="/account/:id/loyalty-id" element={<AuthGuard> <RouteGuard><LoyaltyId /></RouteGuard> </AuthGuard>} />
              <Route path="/account/:id/transaction-history" element={<AuthGuard> <RouteGuard><TransactionHistory /></RouteGuard> </AuthGuard>} />
              <Route path="/account/:id/aggregates" element={<AuthGuard> <RouteGuard><Aggregates /></RouteGuard> </AuthGuard>} />
              <Route path="/account/:id/merge-history" element={<AuthGuard> <RouteGuard><MergeHistory /></RouteGuard> </AuthGuard>} />

              {/* Redirect /account/:id to account-summary */}
              <Route path="/account/:id" element={<Navigate to="account-summary" replace />} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Box>
        </div>
      </div>
    </>
  );

  return (
    <>
        <Box sx={{ display: 'flex', height: 'calc(100vh - 56px)', width: '100%' }}>
          <div className='flex flex-col w-full'>
            {mainContent}
          </div>

          <Drawer
            open={isOpen}
            onClose={() => closeSidenav()}
            title={titleOfDrawer || ''}
            showCloseButton={true}
            showBackdrop={true}
            closeOnBackdropClick={false}
            className="mcp-drawer-component bg-[--md-sys-color-surface] !min-w-[40rem] !rounded-none"
          >
            {sidenavContent}
          </Drawer>

          <Spinner />

          {showToasterTypeAndMessage.type !== '' && (
            <Toast
              type={showToasterTypeAndMessage.type}
              message={showToasterTypeAndMessage.message}
              onClose={() => updateShowToasterTypeToEmpty()}
              duration={5000}

            />
          )}
        </Box>
    </>
  );
}

export const App: React.FC = () => {
  return (
    <LoaderProvider>
    <main>
      <ThemeProvider>
        <SidenavProvider>
          <AuthProvider>
          <AppContent />
          </AuthProvider>
          </SidenavProvider>
      </ThemeProvider>
    </main>
    </LoaderProvider>
  );
};

export default App;