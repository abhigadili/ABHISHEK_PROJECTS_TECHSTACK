import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  FileText,
  BarChart3,
  GitBranch,
  MoreHorizontal,
  ScrollText,
  Layers,
  MapPin,
  Package,
  List,
  Bell,
  Settings,
  LogOut,
  Menu,
  ChevronDown,
  ChevronRight,
  Check,
  ChevronLeft
} from 'lucide-react';
import { Logo } from './Logo';
import { useAppDispatch, useAppSelector, useAuth } from '../hooks/useAuth';
import { MemberInfo } from '../types/member';
import { ApiService } from '../services/APIServices';
import { setAllProgramsList, setGeneratedSchema, setSelectedProgram, setSelectedPromoFolder } from '../store/slices/authSlice';
import ProgramSelect from './ProgramSelect';

interface LayoutProps {
  children: React.ReactNode;
  showBreadcrumb?: boolean;
  showSideNav?: boolean;
}

interface NavItem {
  icon: React.ElementType;
  label: string;
  href: string;
  children?: NavItem[];
  clickable?: boolean;
}

const primaryNavItems: NavItem[] = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard', clickable: true },
  { icon: Users, label: 'Members', href: '#', clickable: false },
  { icon: FileText, label: 'Policies', href: '/policies', clickable: true },
  { icon: BarChart3, label: 'Analytics', href: '#', clickable: false },
  { icon: GitBranch, label: 'Flow Composer', href: '#', clickable: false },
  {
    icon: MoreHorizontal,
    label: 'Others',
    href: '#',
    clickable: true,
    children: [
      { icon: ScrollText, label: 'Rules', href: '#', clickable: false },
      { icon: Layers, label: 'Segments', href: '#', clickable: false },
      { icon: MapPin, label: 'Locations', href: '#', clickable: false },
      { icon: Package, label: 'Products', href: '#', clickable: false },
      { icon: List, label: 'Named Lists', href: '#', clickable: false }
    ]
  }
];

const utilityNavItems: NavItem[] = [
  { icon: Bell, label: 'Notifications', href: '#', clickable: false },
  { icon: Settings, label: 'Settings', href: '#', clickable: false }
];

export function Layout({ children, showBreadcrumb = true, showSideNav = true }: LayoutProps) {
  const [isNavExpanded, setIsNavExpanded] = useState(false);
  const [activeNavItem, setActiveNavItem] = useState('Dashboard');
  const [showOthersMenu, setShowOthersMenu] = useState(false);
  const [bgColor, setBgColor] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const dispatch = useAppDispatch();

  const member: MemberInfo | null = useAppSelector((state) => state.auth.member);
  const [expandedGroups, setExpandedGroups] = useState<string[]>([]);
  const hasRun = useRef(false);
  const [programs, setPrograms] = useState<Program[]>([]);
  const formattedName = member?.UserName.replace(/[^a-zA-Z ]/g, " "); // Replace special chars with spaces
  const encodedName = encodeURIComponent(formattedName ?? '');

  useEffect(() => {
    if (!hasRun.current) {
      fetchPrograms();
      hasRun.current = true;
    }
    setBgColor(getColorFromUsername(encodedName));
  }, []);

  const fetchPrograms = async () => {
    try {
      const programsData: Program[] = await ApiService.getPrograms();
      setPrograms(programsData);
      dispatch(setAllProgramsList(programsData));
      dispatch(setSelectedProgram(programsData[0]._id));
      fetchPromoFolders(programsData[0]._id);
      getTreeData(programsData[0]._id);
    } catch (error) {
      console.error('Error fetching programs:', error);
    }
  };

  const fetchPromoFolders = async (programId: string) => {
    if (!programId) return;

    try {
      const data = await ApiService.getPromoRuleFolder(programId);
      if (data.length) {
        dispatch(setSelectedPromoFolder({ name: data[0].name, id: data[0]._id, ...data[0] }));
      }
    } catch (err) {
      console.error('Failed to fetch promo folders', err);
    }
  };

  const getTreeData = async (programId: string) => {
    try {
      const data: Program[] = await ApiService.generateTree(programId);
      dispatch(setGeneratedSchema(data));
    } catch (error) {
      console.error('Error fetching programs:', error);
    }
  }

  const handleLogout = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      logout();
      navigate('/login');
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  const getColorFromUsername = (username: string) => {
    let hash = 0;
    for (let i = 0; i < username.length; i++) {
      hash = username.charCodeAt(i) + ((hash << 5) - hash);
    }
    const color = `00000${(hash & 0xffffff).toString(16)}`.slice(-6); // Convert to hex
    return color.toUpperCase();
  };

  // Update active nav item based on current path
  useEffect(() => {
    const path = location.pathname;
    const navItem = primaryNavItems.find(item => item.href === path);
    if (navItem) {
      setActiveNavItem(navItem.label);
    }
  }, [location.pathname]);

  const handleNavMouseLeave = () => {
    setIsNavExpanded(false);
    setShowOthersMenu(false);
  };

  const renderNavItems = (items: NavItem[], level = 0) => {
    return items.map((item) => (
      <div key={item.label}
        className={`relative ${item.children ? 'group/others' : ''}`}
        onMouseEnter={() => item.children && setShowOthersMenu(true)}
        onMouseLeave={() => item.children && setShowOthersMenu(false)}
      >
        <button
          onClick={() => {
            setActiveNavItem(item.label);

            // Navigate using React Router
            if (item.href && item.href !== '#' && item.clickable) {
              navigate(item.href);
            }
          }}
          className={`flex flex-col items-center w-full px-4 py-3 rounded-lg transition-all duration-standard ${activeNavItem === item.label
              ? 'bg-primary-container text-on-primary-container'
              : 'text-on-surface-variant hover:bg-surface-container-highest hover:text-on-surface'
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
                    ? 'text-on-primary-container'
                    : 'text-on-surface-variant group-hover:text-on-surface'
                  }`} />
              </div>
            </>
          ) : (
            <div className="flex w-full items-center">
              <div className="flex items-center justify-center w-6 h-6 shrink-0">
                <item.icon className={`w-6 h-6 ${activeNavItem === item.label
                    ? 'text-on-primary-container'
                    : 'text-on-surface-variant group-hover:text-on-surface'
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
            onMouseEnter={() => setShowOthersMenu(true)}
            onMouseLeave={() => setShowOthersMenu(false)}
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
        className={`secondary-nav fixed top-0 h-screen bg-surface-container-lowest border-r border-surface-container-highest z-[95] ${isNavExpanded ? 'left-[280px]' : 'left-[72px]'
          } w-[240px] transition-all duration-300 ease-out shadow-elevation-2`}
        aria-label="Secondary navigation"
        onMouseEnter={() => {
          setShowOthersMenu(true);
          setIsNavExpanded(true);
        }}
        onMouseLeave={() => {
          setShowOthersMenu(false);
        }}
      >
        <div className="h-16 flex items-center px-4 border-b border-surface-container-highest">
          <span className="text-base font-medium text-on-surface">{othersItem.label}</span>
        </div>
        <div className="p-2 space-y-2">
          {othersItem.children.map((item) => (
            <button
              key={item.label}
              onClick={() => setActiveNavItem(item.label)}
              className={`flex items-center w-full px-4 py-3 rounded-lg transition-all duration-standard ${activeNavItem === item.label
                  ? 'bg-primary-container text-on-primary-container'
                  : 'text-on-surface-variant hover:bg-surface-container-highest hover:text-on-surface'
                }`}
              role="link"
              aria-label={item.label}
              disabled={!item.clickable}
            >
              <div className="flex items-center justify-center w-6 h-6 shrink-0">
                <item.icon className={`w-6 h-6 ${activeNavItem === item.label
                    ? 'text-on-primary-container'
                    : 'text-on-surface-variant group-hover:text-on-surface'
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
    <div className="min-h-screen bg-surface flex">
      {/* Navigation wrapper */}
      {showSideNav && <div
        className="nav-wrapper fixed top-0 left-0 h-screen z-[100]"
        onMouseLeave={handleNavMouseLeave}
      >
        {/* Navigation Sidebar */}
        <nav
          className={`main-nav fixed top-0 left-0 h-screen bg-surface-container-lowest border-r border-surface-container-highest ${isNavExpanded ? 'w-[280px]' : 'w-[72px]'
            } will-change-[width] transform-gpu transition-[width] duration-300 ease-out hover:w-[280px] group/nav shadow-elevation-2`}
          aria-label="Main navigation"
          onMouseEnter={() => setIsNavExpanded(true)}
        >
          <Logo isExpanded={isNavExpanded} />

          <div className="flex flex-col h-[calc(100vh-4rem)] overflow-hidden">

            {isNavExpanded && <div className="h-16 flex items-center px-4 border-b border-surface-container-highest">
              <ProgramSelect programsList={programs} />
            </div>
            }

            {/* Primary Navigation */}
            <div className="flex-1 p-2 space-y-2 overflow-y-auto overflow-x-hidden will-change-transform">
              {renderNavItems(primaryNavItems)}
            </div>

            {/* Utility Navigation */}
            <div className="p-2 space-y-2 border-t border-surface-container-highest mt-6">
              {renderNavItems(utilityNavItems)}

              {/* User Profile */}
              <div className={`mt-4 px-4 py-3 ${isNavExpanded ? 'flex items-center gap-3' : 'text-center'} group-hover:flex group-hover:items-center group-hover:gap-3`}>
                {/* <img
                  src="https://ui-avatars.com/api/?name=K+Valluru&background=6750A4&color=fff"
                  alt="User"
                  className="w-8 h-8 rounded-full"
                /> */}
                <img
                  src={`https://ui-avatars.com/api/?name=${encodedName}&background=${bgColor}&color=fff`}
                  alt={member?.UserName}
                  className="w-8 h-8 rounded-full"
                />
                <div className={`flex-1 min-w-0 ${!isNavExpanded ? 'hidden' : ''} group-hover:block`}>
                  <p className="text-sm font-medium text-on-surface truncate">{member?.UserName}</p>
                  <p className="text-xs text-on-surface-variant">Admin</p>
                </div>
                <button
                  className={`p-2 rounded-lg hover:bg-surface-container-highest transition-colors duration-200 ease-out ${!isNavExpanded ? 'hidden' : ''} group-hover:block`}
                  aria-label="Log out"
                >
                  <LogOut className="w-5 h-5 text-on-surface-variant" onClick={handleLogout} />
                </button>
              </div>
            </div>
          </div>
        </nav>

        {/* Secondary Navigation */}
        {renderSecondaryNav()}
      </div>}

      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-black/20 transition-opacity duration-300 ease-out ${isNavExpanded ? 'ml-[280px]' : 'ml-[72px]'
          } ${isNavExpanded ? 'opacity-100 visible' : 'opacity-0 invisible'
          } group-hover/nav:opacity-100 group-hover/nav:visible z-[90]`}
        aria-hidden="true"
      />

      {/* Main Content */}
      {showSideNav && <main className="flex-1 w-full ml-[72px] relative">
        <div className="container-xl py-6 w-full">
          {children}
        </div>
      </main>}
      {!showSideNav && <main className="w-full">
        {children}
      </main>}
    </div>
  );
}