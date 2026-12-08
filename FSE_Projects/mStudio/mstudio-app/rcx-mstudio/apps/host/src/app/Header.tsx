import { AppSwitcher, IApp, Button } from '@lm-org/rds';
import {
  setSelectedApp,
  useAppDispatch,
  useAppSelector,
} from '@rcx-mstudio/shared-components';
import { Bell, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';
import { appOptions } from './app';
import { UserAvatar } from './components/UserAvatar';

interface HeaderProps {
  apps?: typeof appOptions;
}

export function Header({ apps }: HeaderProps) {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const selectedApp = useAppSelector(state => state.app.selectedApp);
  const isAuthenticated = useAppSelector(state => state.auth.isAuthenticated);

  // Notification state
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);
  const notificationCount = 0; // Hardcoded as requested

  // Use apps with permissions if provided, otherwise fall back to original appOptions
  const appsToUse = apps || appOptions;
  const currentApp =
    appsToUse.find(app => app.id === selectedApp) || appsToUse[0];

  const handleAppChange = (app: IApp) => {
    dispatch(setSelectedApp(app.id));
    // Navigate to the app's default path instead of just /{appId}
    const defaultPath = app.defaultPath || `/${app.id}/dashboard`;
    navigate(defaultPath);
  };

  // Close notification dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setIsNotificationOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Close notification dropdown on Escape key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsNotificationOpen(false);
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <div className="flex items-center justify-between w-full">
      <div style={{ position: 'absolute', left: '220px' }}>
        <AppSwitcher
          apps={appsToUse}
          currentApp={currentApp}
          onAppChange={handleAppChange}
        />
      </div>
      {/* Left side - Empty for now */}

      {/* Right side - App Selector, Notification, User */}
      <div className="flex items-center gap-4">
        {/* App Selector */}

        {/* Commenting it out as UserAvatar has notification functionality */}
        {/* <div className="relative" ref={notificationRef}>
          <Button 
            size="icon" 
            iconVariant="standard"
            className="hover:bg-[--md-sys-color-surface-container-hover] transition-colors relative"
            title="Notifications"
            onClick={() => setIsNotificationOpen(!isNotificationOpen)}
            aria-expanded={isNotificationOpen}
            aria-haspopup="true"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 bg-rds-secondary text-white text-xs font-medium rounded-full h-5 w-5 flex items-center justify-center min-w-[20px] shadow-sm">
              {notificationCount}
            </span>
          </Button>

          {isNotificationOpen && (
            <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
              <div className="px-4 py-3 border-b border-gray-100">
                <h3 className="text-sm font-semibold text-gray-900">Notifications</h3>
              </div>
              
              <div className="p-6">
                <div className="text-center">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Bell className="w-8 h-8 text-gray-400" />
                  </div>
                  <h4 className="text-sm font-medium text-gray-900 mb-2">No notifications</h4>
                  <p className="text-xs text-gray-500">
                    You're all caught up! Check back later for updates.
                  </p>
                </div>
              </div>
              
              <div className="px-4 py-3 border-t border-gray-100 bg-gray-50 rounded-b-lg">
                <button className="text-xs text-rds-primary">
                  View all notifications
                </button>
              </div>
            </div>
          )}
        </div> */}

        {/* User Avatar */}
        <UserAvatar />
      </div>
    </div>
  );
}
