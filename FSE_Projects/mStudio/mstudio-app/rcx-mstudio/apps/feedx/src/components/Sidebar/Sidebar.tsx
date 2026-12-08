import { NavLink } from 'react-router-dom';
import { useDrawer } from '@/services/drawer/useDrawer';
import { useState, useEffect } from 'react';
import { useNavigationGuard } from '@/contexts/NavigationContext';
import DashboardIcon from '../../assets/icons/Dashboard.svg';
import IntegrationsIcon from '../../assets/icons/integrations.svg';
import TemplatesIcon from '../../assets/icons/Templates.svg';
import ConnectionsIcon from '../../assets/icons/connection.svg';
import PartnersIcon from '../../assets/icons/Partners.svg';
import RunHistoryIcon from '../../assets/icons/run-history.svg';
import { useUtils } from '@/services/utils/useUtils';
import { useDispatch } from 'react-redux';
import { setSideBar } from '@/redux/slices/authSlice';

const navigation = [
  { path: '/dashboard', label: 'Dashboard', icon: DashboardIcon },
  {
    path: '/partners',
    label: 'Partners',
    icon: PartnersIcon,
    permission: { FX_Partner: ['read'] },
  },
  {
    path: '/connections',
    label: 'Connections',
    icon: ConnectionsIcon,
    permission: { FX_Connection: ['read'] },
  },
  {
    path: '/templates',
    label: 'Templates',
    icon: TemplatesIcon,
    permission: { FX_IntegrationTemplate: ['read'] },
  },
  {
    path: '/integrations',
    label: 'Integrations',
    icon: IntegrationsIcon,
    permission: { FX_Integration: ['read'] },
  },
  {
    path: '/run-history',
    label: 'Run History',
    icon: RunHistoryIcon,
    permission: { FX_RunHistory: ['read'] },
  },
];

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
  isMobile?: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  isMobile = false,
}) => {
  const { isDrawerOpen, setDrawerState } = useDrawer();
  const [expanded, setExpanded] = useState(
    isOpen !== undefined ? isOpen : isDrawerOpen
  );
  const { checkPerms } = useUtils();
  const dispatch = useDispatch();
  const { navigateWithConfirmation, checkForUnsavedChanges } = useNavigationGuard();

  useEffect(() => {
    if (isOpen !== undefined) {
      setExpanded(isOpen);
      setDrawerState(isOpen);
    }
  }, [isOpen, setDrawerState]);

  useEffect(() => {
    if (isOpen === undefined) {
      setExpanded(isDrawerOpen);
      dispatch(setSideBar({ isSideBarOpened: isDrawerOpen }));
    }
  }, [isDrawerOpen, isOpen]);

  const handleLinkClick = () => {
    if (isMobile && onClose) {
      onClose();
    }
  };

  const handleMenuClick = (path: string) => {
    const hasChanges = checkForUnsavedChanges();
    
    navigateWithConfirmation(path, hasChanges);
    
    if (isMobile && onClose) {
      onClose();
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isMobile && expanded && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={onClose}
          aria-label="Close sidebar"
        />
      )}

      <nav
        className={`
          h-full bg-[--md-sys-color-surface] overflow-y-auto z-50
          ${isMobile
            ? `fixed top-0 left-0 transform transition-transform duration-300 ease-in-out
               ${expanded ? 'translate-x-0' : '-translate-x-full'} 
               w-56 md:relative md:translate-x-0`
            : ''
          }
        `}
        aria-expanded={expanded}
      >
        <div className="flex flex-col h-full">
          <div className="flex-1 py-4">
            <ul className="space-y-1">
              {navigation
                .filter(
                  item =>
                    !item.permission ||
                    (item.permission && checkPerms(item.permission))
                )
                .map(item => (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      onClick={(e) => {
                        e.preventDefault();
                        handleMenuClick(item.path);
                      }}
                      className={({ isActive }) => `
                        relative flex items-center h-12 text-sm font-medium 
                        ${expanded ? 'px-4 gap-3' : 'px-3 justify-center'}
                        ${isActive
                          ? 'text-[--md-sys-color-on-surface] bg-[--md-sys-color-secondary-container]'
                          : 'text-rds-on-surface-variant hover:bg-[--md-sys-color-surface] hover:text-[--md-sys-color-on-surface]'
                        }
                        transition-all duration-200 ease-in-out
                        focus:outline-none focus-visible:ring-2 focus-visible:ring-rds-primary
                      `}
                      title={item.label}
                    >
                      <img
                        src={item.icon}
                        alt={item.label}
                        className="w-5 h-5 flex-shrink-0"
                        aria-hidden="true"
                      />
                      {expanded && (
                        <span className="truncate text-[--md-sys-color-on-surface] font-medium">
                          {item.label}
                        </span>
                      )}
                    </NavLink>
                  </li>
                ))}
            </ul>
          </div>
        </div>
      </nav>
    </>
  );
};

export default Sidebar;
