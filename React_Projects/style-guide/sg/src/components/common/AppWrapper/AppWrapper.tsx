import {
  Bell,
  Check,
  ChevronRight,
  LogOut,
  Menu,
  Monitor,
  Moon,
  Settings,
  Sun,
  User,
} from "lucide-react";
import React, { useEffect, useRef, useState, type ReactNode } from "react";

import { rcxLogo } from "../../../config/logo-urls";
import { useTheme, type ThemeMode } from "../../../theme/ThemeContext";
import { AppNav } from "../AppNav";
import { NavigationItem, type IApp } from "../AppSwitcher";
import { Avatar } from "../Avatar";
import { Badge } from "../Badge";
import { Button } from "../Button";
import { Divider } from "../Divider";
import { TopNavigation } from "../TopNavigation";

// Notification type
export interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type?: "info" | "success" | "warning" | "error";
}

// User info type
export interface UserInfo {
  name: string;
  email: string;
  avatar?: string;
  role?: string;
}

interface AppWrapperProps {
  currentApp: IApp;
  mainContent: ReactNode;
  isSidebarCollapsed?: boolean;
  headerContent?: ReactNode;
  onNavigationChange?: (navItem: NavigationItem) => void;
  className?: string;
  showSideNav?: boolean;
  /** Show search input in navigation. Default: true (hidden) */
  hideSearch?: boolean;
  /** Hide notifications dropdown. Default: false (shown) */
  hideNotifications?: boolean;
  /** Hide user menu dropdown. Default: false (shown) */
  hideUserMenu?: boolean;
  // User menu props
  user?: UserInfo;
  onLogout?: () => void;
  onSettingsClick?: () => void;
  onProfileClick?: () => void;
  // Notifications props
  notifications?: Notification[];
  onNotificationClick?: (notification: Notification) => void;
  onMarkAllRead?: () => void;
  onViewAllNotifications?: () => void;
}

export const AppWrapper: React.FC<AppWrapperProps> = ({
  currentApp,
  headerContent,
  mainContent,
  onNavigationChange,
  className = "",
  isSidebarCollapsed = false,
  showSideNav = true,
  hideSearch = true,
  hideNotifications = false,
  hideUserMenu = false,
  user,
  onLogout,
  onSettingsClick,
  onProfileClick,
  notifications = [],
  onNotificationClick,
  onMarkAllRead,
  onViewAllNotifications,
}) => {
  {
    /* State management for navigation control */
  }
  const [activeItem, setActiveItem] = useState(
    currentApp.navigationItems[0]?.id || ""
  );
  const [sidebarCollapsed, setSidebarCollapsed] = useState(isSidebarCollapsed);
  const [search, setSearch] = useState("");

  // Dropdown states
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [themeSubmenuOpen, setThemeSubmenuOpen] = useState(false);

  // Refs for click outside handling
  const userMenuRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);

  // Reset active item when current app changes
  useEffect(() => {
    setActiveItem(currentApp.navigationItems[0]?.id || "");
  }, [currentApp.id]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setUserMenuOpen(false);
        setThemeSubmenuOpen(false);
      }
      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(event.target as Node)
      ) {
        setNotificationsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  {
    /* Theme context for logo selection */
  }
  const { theme, setTheme } = useTheme();

  // Count unread notifications
  const unreadCount = notifications.filter((n) => !n.read).length;

  // Get user initials from name (e.g., "John Doe" → "JD")
  const getUserInitials = (name?: string): string => {
    if (!name) return "";
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
    }
    return parts[0].charAt(0).toUpperCase();
  };

  // Theme options
  const themeOptions: { value: ThemeMode; label: string; icon: React.ReactNode }[] = [
    { value: "light", label: "Light", icon: <Sun className="w-4 h-4" /> },
    { value: "dark", label: "Dark", icon: <Moon className="w-4 h-4" /> },
    { value: "system", label: "System", icon: <Monitor className="w-4 h-4" /> },
  ];

  {
    /* Function to get the appropriate logo based on current theme */
  }
  const getThemeAwareLogo = (type: "full" | "short" = "full") => {
    if (theme === "dark") {
      return type === "full" ? rcxLogo.fullWhite : rcxLogo.shortWhite;
    } else {
      return type === "full" ? rcxLogo.fullColor : rcxLogo.shortColor;
    }
  };

  {
    /* Determine navigation style based on nav item count */
  }
  const useTopNav = false; // currentApp.navigationItems.length < 3;

  {
    /* Handle navigation change with callback */
  }
  const handleNavigationChange = (navItem: NavigationItem) => {
    setActiveItem(navItem.id);
    onNavigationChange?.(navItem);
  };

  {
    /* Sidebar Navigation component */
  }
  const SidebarNavigation = (
    <AppNav
      variant={sidebarCollapsed ? "collapsed" : "expanded"}
      items={currentApp.navigationItems}
      onItemClick={handleNavigationChange}
      collapsed={sidebarCollapsed}
      search={search}
      onSearchChange={setSearch}
      minHeight="100%"
      currentApp={{ name: currentApp.name, icon: currentApp.icon }}
      width={currentApp.sideNavWidth}
      hideSearch={hideSearch}
    />
  );

  {
    /* Top Navigation component */
  }
  const TopNavComponent = (
    <TopNavigation
      items={currentApp.navigationItems}
      activeItem={activeItem}
      onItemClick={handleNavigationChange}
    />
  );

  {
    /* Header component - full width */
  }
  const AppHeader = (
    <header className="h-16 border-b border-[--md-sys-color-outline-variant] flex items-center justify-between px-3 md:px-3 w-full">
      <div className="flex items-center gap-2">
        {/* Hamburger Menu Button - show on all screen sizes when using sidebar navigation */}
        {!useTopNav && showSideNav && (
          <Button
            size="icon"
            iconVariant="standard"
            onClick={() => {
              setSidebarCollapsed(!sidebarCollapsed);
            }}
            className="w-10 h-10"
            title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <Menu className="w-5 h-5" />
          </Button>
        )}

        {/* Logo */}
        <img
          src={getThemeAwareLogo()}
          alt="RCX Logo"
          className={`h-8 pl-4`}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = "none";
          }}
        />
      </div>

      {/* Header Right Side - Custom content + Notifications + User Menu */}
      <div className="flex items-center gap-2">
        {/* Custom header content */}
        {headerContent}

        {/* Notifications */}
        {!hideNotifications && (
        <div className="relative" ref={notificationsRef}>
          <Button
            size="icon"
            iconVariant="standard"
            onClick={() => {
              setNotificationsOpen(!notificationsOpen);
              setUserMenuOpen(false);
            }}
            title="Notifications"
            className="relative"
          >
            {unreadCount > 0 ? (
              <Badge
                content={unreadCount > 9 ? "9+" : unreadCount}
                color="error"
                anchorOrigin={{ vertical: "top", horizontal: "right" }}
              >
                <Bell className="w-5 h-5" />
              </Badge>
            ) : (
              <Bell className="w-5 h-5" />
            )}
          </Button>

          {/* Notifications Dropdown */}
          {notificationsOpen && (
            <div className="absolute right-0 top-full mt-2 w-80 bg-[--md-sys-color-surface-container-lowest] rounded-lg shadow-elevation-2 border border-[--md-sys-color-outline-variant] z-50 overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-[--md-sys-color-outline-variant]">
                <span className="text-title-medium font-medium text-[--md-sys-color-on-surface]">
                  Notifications
                </span>
                {unreadCount > 0 && onMarkAllRead && (
                  <button
                    onClick={() => {
                      onMarkAllRead();
                    }}
                    className="text-label-medium text-[--md-sys-color-primary] hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              {/* Notification List */}
              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="px-4 py-8 text-center">
                    <Bell className="w-10 h-10 mx-auto mb-2 text-[--md-sys-color-on-surface-variant] opacity-50" />
                    <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">
                      No notifications
                    </p>
                  </div>
                ) : (
                  notifications.slice(0, 5).map((notification) => (
                    <button
                      key={notification.id}
                      onClick={() => {
                        onNotificationClick?.(notification);
                        setNotificationsOpen(false);
                      }}
                      className={`w-full px-4 py-3 text-left hover:bg-[--md-sys-color-surface-container-high] transition-colors border-b border-[--md-sys-color-outline-variant] last:border-b-0 ${
                        !notification.read ? "bg-[--md-sys-color-primary-container]/20" : ""
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-2 h-2 mt-2 rounded-full flex-shrink-0 ${
                            !notification.read
                              ? "bg-[--md-sys-color-primary]"
                              : "bg-transparent"
                          }`}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-body-medium font-medium text-[--md-sys-color-on-surface] truncate">
                            {notification.title}
                          </p>
                          <p className="text-body-small text-[--md-sys-color-on-surface-variant] line-clamp-2">
                            {notification.message}
                          </p>
                          <p className="text-label-small text-[--md-sys-color-on-surface-variant] mt-1">
                            {notification.time}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>

              {/* Footer */}
              {notifications.length > 0 && onViewAllNotifications && (
                <div className="border-t border-[--md-sys-color-outline-variant]">
                  <button
                    onClick={() => {
                      onViewAllNotifications();
                      setNotificationsOpen(false);
                    }}
                    className="w-full px-4 py-3 text-center text-label-large text-[--md-sys-color-primary] hover:bg-[--md-sys-color-surface-container-high] transition-colors"
                  >
                    View all notifications
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
        )}

        {/* User Menu */}
        {!hideUserMenu && (
        <div className="relative" ref={userMenuRef}>
          <button
            onClick={() => {
              setUserMenuOpen(!userMenuOpen);
              setNotificationsOpen(false);
              setThemeSubmenuOpen(false);
            }}
            className="flex items-center gap-2 p-1 rounded-full hover:bg-[--md-sys-color-surface-container-high] transition-colors"
            title={user?.name || "User menu"}
          >
            <Avatar
              size="sm"
              alt={user?.name}
            >
              {getUserInitials(user?.name) || <User className="w-4 h-4" />}
            </Avatar>
          </button>

          {/* User Menu Dropdown */}
          {userMenuOpen && (
            <div className="absolute right-0 top-full mt-2 w-64 bg-[--md-sys-color-surface-container-lowest] rounded-lg shadow-elevation-2 border border-[--md-sys-color-outline-variant] z-50 overflow-hidden">
              {/* User Info Header */}
              {user && (
                <>
                  <div className="px-4 py-3 border-b border-[--md-sys-color-outline-variant]">
                    <div className="flex items-center gap-3">
                      <Avatar
                        size="md"
                        alt={user.name}
                      >
                        {getUserInitials(user.name)}
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-body-medium font-medium text-[--md-sys-color-on-surface] truncate">
                          {user.name}
                        </p>
                        <p className="text-body-small text-[--md-sys-color-on-surface-variant] truncate">
                          {user.email}
                        </p>
                        {user.role && (
                          <p className="text-label-small text-[--md-sys-color-primary] mt-0.5">
                            {user.role}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Menu Items */}
              <div className="py-1">
                {/* Profile */}
                {onProfileClick && (
                  <button
                    onClick={() => {
                      onProfileClick();
                      setUserMenuOpen(false);
                    }}
                    className="w-full px-4 py-2.5 flex items-center gap-3 text-left hover:bg-[--md-sys-color-surface-container-high] transition-colors"
                  >
                    <User className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" />
                    <span className="text-body-medium text-[--md-sys-color-on-surface]">
                      Profile
                    </span>
                  </button>
                )}

                {/* Settings */}
                {onSettingsClick && (
                  <button
                    onClick={() => {
                      onSettingsClick();
                      setUserMenuOpen(false);
                    }}
                    className="w-full px-4 py-2.5 flex items-center gap-3 text-left hover:bg-[--md-sys-color-surface-container-high] transition-colors"
                  >
                    <Settings className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" />
                    <span className="text-body-medium text-[--md-sys-color-on-surface]">
                      Settings
                    </span>
                  </button>
                )}

                {/* Theme Selector */}
                <div className="relative">
                  <button
                    onClick={() => setThemeSubmenuOpen(!themeSubmenuOpen)}
                    className="w-full px-4 py-2.5 flex items-center justify-between text-left hover:bg-[--md-sys-color-surface-container-high] transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      {theme === "dark" ? (
                        <Moon className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" />
                      ) : theme === "light" ? (
                        <Sun className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" />
                      ) : (
                        <Monitor className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" />
                      )}
                      <span className="text-body-medium text-[--md-sys-color-on-surface]">
                        Theme
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-body-small text-[--md-sys-color-on-surface-variant] capitalize">
                        {theme}
                      </span>
                      <ChevronRight
                        className={`w-4 h-4 text-[--md-sys-color-on-surface-variant] transition-transform ${
                          themeSubmenuOpen ? "rotate-90" : ""
                        }`}
                      />
                    </div>
                  </button>

                  {/* Theme Submenu */}
                  {themeSubmenuOpen && (
                    <div className="bg-[--md-sys-color-surface-container] border-y border-[--md-sys-color-outline-variant]">
                      {themeOptions.map((option) => (
                        <button
                          key={option.value}
                          onClick={() => {
                            setTheme(option.value);
                            setThemeSubmenuOpen(false);
                          }}
                          className="w-full px-4 py-2.5 flex items-center justify-between text-left hover:bg-[--md-sys-color-surface-container-high] transition-colors"
                        >
                          <div className="flex items-center gap-3 pl-4">
                            {option.icon}
                            <span className="text-body-medium text-[--md-sys-color-on-surface]">
                              {option.label}
                            </span>
                          </div>
                          {theme === option.value && (
                            <Check className="w-4 h-4 text-[--md-sys-color-primary]" />
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Logout */}
              {onLogout && (
                <>
                  <Divider />
                  <div className="py-1">
                    <button
                      onClick={() => {
                        onLogout();
                        setUserMenuOpen(false);
                      }}
                      className="w-full px-4 py-2.5 flex items-center gap-3 text-left hover:bg-[--md-sys-color-error-container]/30 transition-colors"
                    >
                      <LogOut className="w-4 h-4 text-[--md-sys-color-error]" />
                      <span className="text-body-medium text-[--md-sys-color-error]">
                        Sign out
                      </span>
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
        )}
      </div>
    </header>
  );

  {
    /* Main content component */
  }
  const MainContent = (
    <div className="flex-1 overflow-auto">
      {/* Top Navigation for small apps */}
      {useTopNav && TopNavComponent}

      {/* Content Area */}
      <div className="h-full overflow-auto">{mainContent}</div>
    </div>
  );

  return (
    <div className={`flex flex-col h-screen ${className}`}>
      {/* Full Width Header */}
      {AppHeader}

      {/* Main Layout Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar Navigation - only show for apps with 3+ nav items */}
        {!useTopNav  && showSideNav && (
          <>
            {/* Desktop Sidebar (lg+) */}
            <div className="hidden lg:block">
              <div className="relative h-full">{SidebarNavigation}</div>
            </div>

            {/* Tablet Sidebar (md-lg) */}
            <div className="hidden md:block lg:hidden">
              <div className="relative h-full">
                <AppNav
                  variant="expanded"
                  items={currentApp.navigationItems}
                  onItemClick={handleNavigationChange}
                  collapsed={false}
                  search={search}
                  onSearchChange={setSearch}
                  minHeight="100%"
                  currentApp={{
                    name: currentApp.name,
                    icon: currentApp.icon,
                  }}
                  width={currentApp.sideNavWidth}
                  hideSearch={hideSearch}
                />
              </div>
            </div>
          </>
        )}

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 p-4">{MainContent}</div>
      </div>
    </div>
  );
};
