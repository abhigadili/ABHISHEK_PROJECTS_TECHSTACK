import {
  BarChart3,
  Bell,
  ChevronRight,
  FileText,
  HelpCircle,
  Layers,
  LayoutDashboard,
  List,
  LogOut,
  MapPin,
  MoreHorizontal,
  Package,
  Settings,
  Users
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { Logo } from './Logo';

interface LayoutProps {
  children: React.ReactNode;
  showBreadcrumb?: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

interface NavItem {
  icon: React.ElementType;
  label: string;
  path: string;
  children?: NavItem[];
  clickable?: boolean;
}

const primaryNavItems: NavItem[] = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard', clickable: true },
  { icon: Users, label: 'Members', path: '/members', clickable: true },
  { icon: FileText, label: 'Policies', path: '/policies', clickable: true },
  { icon: BarChart3, label: 'Analytics', path: '/analytics', clickable: true },
  {
    icon: MoreHorizontal,
    label: 'Others',
    path: '#',
    clickable: true,
    children: [
      { icon: Layers, label: 'Segments', path: '#', clickable: false },
      { icon: MapPin, label: 'Locations', path: '/locations', clickable: true },
      { icon: Package, label: 'Products', path: '/products', clickable: true },
      { icon: List, label: 'Named Lists', path: '#', clickable: false }
    ]
  }
];

const utilityNavItems: NavItem[] = [
  { icon: HelpCircle, label: 'Help', path: '#', clickable: true },
  { icon: Bell, label: 'Notifications', path: '#', clickable: false },
  { icon: Settings, label: 'Settings', path: '#', clickable: false }
];

export function Layout({ children, showBreadcrumb = true, setIsOpen }: LayoutProps) {
  const [isNavExpanded, setIsNavExpanded] = useState(false);
  const [activeNavItem, setActiveNavItem] = useState('Dashboard');
  const [showOthersMenu, setShowOthersMenu] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Update active nav item based on current path
  useEffect(() => {
    const path = location.pathname;
    const navItem = primaryNavItems.find(item => item.path === path);
    if (navItem) {
      setActiveNavItem(navItem.label);
    }
  }, [location.pathname]);

  const handleNavMouseLeave = () => {
    setIsNavExpanded(false);
    // Remove this line to prevent the menu from closing on mouse leave
    // setShowOthersMenu(false);
  };

  const handleNavItemClick = (label: string, path: string) => {
    if (label === 'Help') {
      setIsOpen(true);
    } else if (path && path !== '#') {
      navigate(path);
    }
    setActiveNavItem(label);
  };

  const renderNavItems = (items: NavItem[], level = 0) => {
    return items.map((item) => (
      <div key={item.label}
        className={`relative ${item.children ? 'group/others' : ''}`}
        onMouseEnter={() => {
          if (item.children) {
            setShowOthersMenu(true);
            setIsNavExpanded(true);
          }
        }}
        onMouseLeave={() => {
          if (item.children) {
            // Remove this line to prevent the menu from closing on mouse leave
            // setShowOthersMenu(false);
          }
        }}
      >
        <button
          onClick={() => handleNavItemClick(item.label, item.path)}
          className={`flex flex-col items-center w-full px-4 py-3 rounded transition-all duration-standard ${activeNavItem === item.label
              ? 'bg-rds-primary-container text-rds-on-primary-container'
              : 'text-rds-on-surface-variant hover:bg-rds-surface-container-highest hover:text-rds-on-surface'
            } ${level > 0 ? 'ml-4' : ''} ${!item.clickable ? 'cursor-default' : 'cursor-pointer'}`}
          role={item.children ? 'button' : 'link'}
          aria-label={item.label}
          tabIndex={0}
          disabled={!item.clickable}
        >
          {!isNavExpanded ? (
            <>
              <div className="flex items-center justify-center w-6 h-6 shrink-0">
                <item.icon className={`w-6 h-6 ${activeNavItem === item.label
                    ? 'text-rds-on-primary-container'
                    : 'text-rds-on-surface-variant group-hover:text-rds-on-surface'
                  }`} />
              </div>
            </>
          ) : (
            <div className="flex w-full items-center">
              <div className="flex items-center justify-center w-6 h-6 shrink-0">
                <item.icon className={`w-6 h-6 ${activeNavItem === item.label
                    ? 'text-rds-on-primary-container'
                    : 'text-rds-on-surface-variant group-hover:text-rds-on-surface'
                  }`} />
              </div>
              <span className="flex-1 text-sm font-medium text-left ml-4 truncate">{item.label}</span>
              {item.children && (
                <ChevronRight
                  className="w-4 h-4 shrink-0"
                />
              )}
            </div>
          )}
        </button>
        {/* Invisible connector for smooth hover */}
        {item.children && (
          <div
            className={`nav-connector absolute top-0 ${isNavExpanded ? 'right-[-32px]' : 'right-[-16px]'
              } h-full w-[32px] group-hover/others:block`}
            onMouseEnter={() => {
              setShowOthersMenu(true);
              setIsNavExpanded(true);
            }}
            onMouseLeave={(e: React.MouseEvent) => {
              // Only close the menu when the mouse leaves both the primary and secondary nav
              const primaryNav = document.querySelector('.primary-nav');
              const secondaryNav = document.querySelector('.secondary-nav');
              const navConnector = document.querySelector('.nav-connector');

              if (primaryNav && secondaryNav && navConnector) {
                const primaryRect = primaryNav.getBoundingClientRect();
                const secondaryRect = secondaryNav.getBoundingClientRect();
                const connectorRect = navConnector.getBoundingClientRect();

                const isInPrimaryNav = e.clientX >= primaryRect.left && e.clientX <= primaryRect.right &&
                  e.clientY >= primaryRect.top && e.clientY <= primaryRect.bottom;
                const isInSecondaryNav = e.clientX >= secondaryRect.left && e.clientX <= secondaryRect.right &&
                  e.clientY >= secondaryRect.top && e.clientY <= secondaryRect.bottom;
                const isInConnector = e.clientX >= connectorRect.left && e.clientX <= connectorRect.right &&
                  e.clientY >= connectorRect.top && e.clientY <= connectorRect.bottom;

                if (!isInPrimaryNav && !isInSecondaryNav && !isInConnector) {
                  setShowOthersMenu(false);
                  setIsNavExpanded(false);
                }
              }
            }}
          />
        )}
      </div>
    ));
  };

  const renderSecondaryNav = () => {
    const othersItem = primaryNavItems.find(item => item.label === 'Others');
    if (!othersItem?.children || !showOthersMenu) return null;

    return (
      <nav
        className={`secondary-nav fixed top-0 h-screen bg-rds-surface-container-lowest border-r border-rds-surface-container-highest z-[95] ${isNavExpanded ? 'left-[280px]' : 'left-[72px]'
          } w-[240px] transition-all duration-300 ease-out shadow-elevation-2`}
        aria-label="Secondary navigation"
        onMouseEnter={() => {
          setShowOthersMenu(true);
          setIsNavExpanded(true);
        }}
        onMouseLeave={(e: React.MouseEvent) => {
          // Only close the menu when the mouse leaves both the primary and secondary nav
          const primaryNav = document.querySelector('.primary-nav');
          const secondaryNav = document.querySelector('.secondary-nav');
          const navConnector = document.querySelector('.nav-connector');

          if (primaryNav && secondaryNav && navConnector) {
            const primaryRect = primaryNav.getBoundingClientRect();
            const secondaryRect = secondaryNav.getBoundingClientRect();
            const connectorRect = navConnector.getBoundingClientRect();

            const isInPrimaryNav = e.clientX >= primaryRect.left && e.clientX <= primaryRect.right &&
              e.clientY >= primaryRect.top && e.clientY <= primaryRect.bottom;
            const isInSecondaryNav = e.clientX >= secondaryRect.left && e.clientX <= secondaryRect.right &&
              e.clientY >= secondaryRect.top && e.clientY <= secondaryRect.bottom;
            const isInConnector = e.clientX >= connectorRect.left && e.clientX <= connectorRect.right &&
              e.clientY >= connectorRect.top && e.clientY <= connectorRect.bottom;

            if (!isInPrimaryNav && !isInSecondaryNav && !isInConnector) {
              setShowOthersMenu(false);
              setIsNavExpanded(false);
            }
          }
        }}
      >
        <div className="h-16 flex items-center px-4 border-b border-rds-surface-container-highest">
          <span className="text-base font-medium text-rds-on-surface">{othersItem.label}</span>
        </div>
        <div className="p-2 space-y-2">
          {othersItem.children.map((item) => (
            <button
              key={item.label}
              onClick={() => {
                setActiveNavItem(item.label);
                if (item.path && item.path !== '#' && item.clickable) {
                  navigate(item.path);
                }
                // Only close the menu after clicking a link
                setShowOthersMenu(false);
              }}
              className={`flex items-center w-full px-4 py-3 rounded transition-all duration-standard ${activeNavItem === item.label
                  ? 'bg-rds-primary-container text-rds-on-primary-container'
                  : 'text-rds-on-surface-variant hover:bg-rds-surface-container-highest hover:text-rds-on-surface'
                }`}
              role="link"
              aria-label={item.label}
              disabled={!item.clickable}
            >
              <div className="flex items-center justify-center w-6 h-6 shrink-0">
                <item.icon className={`w-6 h-6 ${activeNavItem === item.label
                    ? 'text-rds-on-primary-container'
                    : 'text-rds-on-surface-variant group-hover:text-rds-on-surface'
                  }`} />
              </div>
              <span className="flex-1 text-sm font-medium text-left ml-4 truncate">{item.label}</span>
            </button>
          ))}
        </div>
      </nav>
    );
  };

  return (
    <div className="min-h-screen bg-rds-surface flex">
      {/* Navigation wrapper */}
      <div
        className="nav-wrapper fixed top-0 left-0 h-screen z-[100]"
        onMouseLeave={handleNavMouseLeave}
      >
        {/* Navigation Sidebar */}
        <nav
          className={`main-nav fixed top-0 left-0 h-screen bg-rds-surface-container-lowest border-r border-rds-surface-container-highest ${isNavExpanded ? 'w-[280px]' : 'w-[72px]'
            } will-change-[width] transform-gpu transition-[width] duration-300 ease-out hover:w-[280px] group/nav shadow-elevation-2`}
          aria-label="Main navigation"
          onMouseEnter={() => setIsNavExpanded(true)}
        >
          <Logo isExpanded={isNavExpanded} />

          <div className="flex flex-col h-[calc(100vh-4rem)] overflow-hidden">
            {/* Primary Navigation */}
            <div className="flex-1 p-2 space-y-2 overflow-y-auto overflow-x-hidden will-change-transform">
              {renderNavItems(primaryNavItems)}
            </div>

            {/* Utility Navigation */}
            <div className="p-2 space-y-2 border-t border-rds-surface-container-highest mt-6">
              {renderNavItems(utilityNavItems)}

              {/* User Profile */}
              <div className={`mt-4 px-4 py-3 ${isNavExpanded ? 'flex items-center gap-3' : 'text-center'} group-hover:flex group-hover:items-center group-hover:gap-3`}>
                <img
                  src="https://ui-avatars.com/api/?name=K+Valluru&background=6750A4&color=fff"
                  alt="User"
                  className="w-8 h-8 rounded-full"
                />
                <div className={`flex-1 min-w-0 ${!isNavExpanded ? 'hidden' : ''} group-hover:block`}>
                  <p className="text-sm font-medium text-rds-on-surface truncate">kvalluru</p>
                  <p className="text-xs text-rds-on-surface-variant">Admin</p>
                </div>
                <button
                  className={`p-2 rounded hover:bg-rds-surface-container-highest transition-colors duration-200 ease-out ${!isNavExpanded ? 'hidden' : ''} group-hover:block`}
                  aria-label="Log out"
                >
                  <LogOut className="w-5 h-5 text-rds-on-surface-variant" />
                </button>
              </div>
            </div>
          </div>
        </nav>

        {/* Secondary Navigation */}
        {renderSecondaryNav()}
      </div>

      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-black/20 transition-opacity duration-300 ease-out ${isNavExpanded ? 'ml-[280px]' : 'ml-[72px]'
          } ${isNavExpanded ? 'opacity-100 visible' : 'opacity-0 invisible'
          } group-hover/nav:opacity-100 group-hover/nav:visible z-[90]`}
        aria-hidden="true"
      />

      {/* Main Content */}
      <main className="flex-1 w-full ml-[72px]">
        <div className="container-xl py-6 w-full">
          {children}
        </div>
      </main>
    </div>
  );
}